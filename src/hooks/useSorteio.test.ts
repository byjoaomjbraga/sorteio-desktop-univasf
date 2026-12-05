import { describe, expect, it } from 'vitest';
import { shuffleNumbers } from './useSorteio';

describe('shuffleNumbers', () => {
  it('preserva todos os numeros sem mutar a lista original', () => {
    const input = [2, 3, 4, 5];
    const shuffled = shuffleNumbers(input, () => 0.25);

    expect([...shuffled].sort((a, b) => a - b)).toEqual(input);
    expect(input).toEqual([2, 3, 4, 5]);
  });

  it('retorna uma nova lista vazia para uma entrada vazia', () => {
    expect(shuffleNumbers([])).toEqual([]);
  });

  it('suporta apenas um elemento', () => {
    expect(shuffleNumbers([2])).toEqual([2]);
  });
});
