import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Autosaver, type AutosaveState } from '@/features/documents/autosaver';

const save = vi.fn<(value: string) => Promise<void>>();
let stateNames: AutosaveState['name'][];
let autosaver: Autosaver<string>;

beforeEach(() => {
  vi.useFakeTimers();
  save.mockReset().mockResolvedValue();
  stateNames = [];
  autosaver = new Autosaver(save, ({ name }) => stateNames.push(name));
});

afterEach(() => {
  vi.useRealTimers();
});

test('saves only the latest value after typing pauses', async () => {
  autosaver.schedule('أ');
  await vi.advanceTimersByTimeAsync(300);
  autosaver.schedule('أب');
  await vi.advanceTimersByTimeAsync(300);
  expect(save).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(300);
  expect(save.mock.calls).toEqual([['أب']]);
  expect(stateNames).toEqual(['saving', 'saving', 'saved']);
});

test('saves at once when asked, and not again', async () => {
  autosaver.schedule('نص');
  await autosaver.flush();
  await autosaver.flush();
  await vi.runAllTimersAsync();
  expect(save.mock.calls).toEqual([['نص']]);
});

test('never lets an older save finish after a newer one', async () => {
  const finished: string[] = [];
  save.mockImplementation(async (value) => {
    await new Promise((resolve) => setTimeout(resolve, value === 'قديم' ? 1000 : 1));
    finished.push(value);
  });
  autosaver.schedule('قديم');
  void autosaver.flush();
  await vi.advanceTimersByTimeAsync(10);
  autosaver.schedule('جديد');
  void autosaver.flush();
  await vi.runAllTimersAsync();
  expect(finished).toEqual(['قديم', 'جديد']);
});

test('reports a failure and tries the same value again', async () => {
  save.mockRejectedValueOnce(new Error('full'));
  autosaver.schedule('نص');
  await autosaver.flush();
  expect(stateNames.at(-1)).toBe('failed');
  await autosaver.flush();
  expect(save.mock.calls).toEqual([['نص'], ['نص']]);
  expect(stateNames.at(-1)).toBe('saved');
});

test('forgets the value when cancelled', async () => {
  autosaver.schedule('نص');
  autosaver.cancel();
  await vi.runAllTimersAsync();
  await autosaver.flush();
  expect(save).not.toHaveBeenCalled();
});
