import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { AppProvider } from '../src/hooks/useApp';
import { serialiseBackup } from '../src/services/backup';
import { loadProperties, saveProperties } from '../src/services/storage';
import { financed, property } from './helpers';

vi.mock('virtual:pwa-register/react', () => ({ useRegisterSW: () => ({ needRefresh: [false], updateServiceWorker: async () => {} }) }));

const open = () => render(<AppProvider><App /></AppProvider>);
const grossYield = () => screen.getByTestId('gross-yield').textContent;

describe('calculator', () => {
  it('shows the gross yield as soon as price and rent are entered', async () => {
    const user = userEvent.setup();
    open();
    expect(grossYield()).toBe('—');
    expect(screen.getByText(/To see the yield, enter: Purchase price; Monthly rent/)).toBeTruthy();
    await user.type(screen.getByLabelText(/^Purchase price/), '200 000');
    await user.type(screen.getByLabelText(/^Monthly rent/), '1000');
    expect(grossYield()).toBe('6.00%');
    await user.type(screen.getByLabelText(/^Monthly rent/), '0');
    expect(grossYield()).toBe('60.00%');
  });

  it('explains a negative price instead of using it', async () => {
    const user = userEvent.setup();
    open();
    await user.type(screen.getByLabelText(/^Monthly rent/), '1000');
    await user.type(screen.getByLabelText(/^Purchase price/), '-200000');
    expect(screen.getByText('Enter zero or a positive number.')).toBeTruthy();
    expect(grossYield()).toBe('—');
  });

  it('saves, edits and keeps properties and unsaved input after a reload', async () => {
    const user = userEvent.setup();
    const first = open();
    await user.type(screen.getByLabelText(/^Purchase price/), '100000');
    await user.type(screen.getByLabelText(/^Monthly rent/), '500');
    await user.click(screen.getByRole('button', { name: 'Save property' }));
    expect(screen.getByText('Enter a name to save this property.')).toBeTruthy();
    expect(loadProperties().properties).toHaveLength(0);
    await user.type(screen.getByLabelText('Property name'), 'Flat');
    await user.click(screen.getByRole('button', { name: 'Save property' }));
    expect(loadProperties().properties).toMatchObject([{ name: 'Flat', values: { purchasePrice: 100000, monthlyRent: 500 } }]);
    await user.type(screen.getByLabelText(/^Monthly rent/), '0');
    first.unmount();

    open();
    expect(grossYield()).toBe('60.00%');
    expect(screen.getByText(/Unsaved changes/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(loadProperties().properties).toMatchObject([{ name: 'Flat', values: { monthlyRent: 5000 } }]);
  });

  it('asks before discarding unsaved input', async () => {
    const user = userEvent.setup();
    open();
    await user.type(screen.getByLabelText(/^Purchase price/), '100000');
    await user.click(screen.getByRole('button', { name: 'Start new' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    expect(screen.getByLabelText<HTMLInputElement>(/^Purchase price/).value).toBe('100 000');
    await user.click(screen.getByRole('button', { name: 'Start new' }));
    await user.click(screen.getByRole('button', { name: 'Discard' }));
    expect(screen.getByLabelText<HTMLInputElement>(/^Purchase price/).value).toBe('');
  });
});

describe('portfolio and comparison', () => {
  it('duplicates and deletes', async () => {
    const user = userEvent.setup();
    saveProperties([property('a', financed)]);
    open();
    await user.click(screen.getByRole('button', { name: 'Duplicate' }));
    expect(loadProperties().properties.map(item => item.name)).toEqual(['Property a', 'Property a (copy)']);
    await user.click(screen.getByRole('button', { name: 'Delete: Property a (copy)' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    expect(loadProperties().properties.map(item => item.id)).toEqual(['a']);
  });

  it('opens a saved property in the form above', async () => {
    const user = userEvent.setup();
    saveProperties([property('a', { purchasePrice: 100000, monthlyRent: 500 })]);
    open();
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    expect(grossYield()).toBe('6.00%');
    expect(document.activeElement?.tagName).toBe('H1');
  });

  it('highlights the best property per metric', async () => {
    saveProperties([property('a', { purchasePrice: 100000, monthlyRent: 500 }), property('b', { purchasePrice: 200000, monthlyRent: 1500 })]);
    open();
    const best = (name: string) => within(screen.getByRole('row', { name: new RegExp(`^${name}`) })).getAllByRole('cell').map(cell => cell.hasAttribute('data-best'));
    expect(best('Purchase price')).toEqual([true, false]);
    expect(best('Gross rental yield')).toEqual([false, true]);
  });
});

describe('settings', () => {
  it('imports by merging and leaves data alone when the file is bad', async () => {
    const user = userEvent.setup();
    saveProperties([property('a')]);
    open();
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    const input = screen.getByLabelText<HTMLInputElement>('Import JSON', { selector: 'input' });
    await user.upload(input, new File(['broken'], 'x.json', { type: 'application/json' }));
    await screen.findByText('This is not a Rentreturn backup file.');
    expect(loadProperties().properties).toHaveLength(1);
    await user.upload(input, new File([serialiseBackup([property('b', financed)])], 'y.json', { type: 'application/json' }));
    await user.click(await screen.findByRole('button', { name: 'Merge' }));
    expect(loadProperties().properties.map(item => item.id)).toEqual(['a', 'b']);
  });

  it('switches language and theme', async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    await user.click(screen.getByRole('button', { name: 'Eesti' }));
    expect(screen.getByRole('dialog', { name: 'Seaded' })).toBeTruthy();
    expect(document.documentElement.lang).toBe('et');
    await user.click(screen.getByRole('button', { name: 'Tume' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Valmis' }));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Kalkulaator');
  });
});
