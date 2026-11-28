import { describe, expect, test } from '@jest/globals';

import { ingredientsReducer, fetchIngredients } from '@services/slices/ingredients';

import type { TIngredientsState } from '@services/slices/ingredients';
import type { TIngredient } from '@utils-types';

const initialState: TIngredientsState = {
  data: [],
  loading: false,
  error: null,
};

const mockIngredients: TIngredient[] = [
  {
    _id: '1',
    name: 'Булка',
    type: 'bun',
    proteins: 80,
    fat: 24,
    carbohydrates: 53,
    calories: 420,
    price: 1255,
    image: 'image.png',
    image_mobile: 'image_mobile.png',
    image_large: 'image_large.png',
  },
];

describe('тесты редьюсера ingredients', () => {
  test('экшен, несуществующий в приложении', () => {
    const newState = ingredientsReducer(undefined, { type: 'UNKNOWN' });
    expect(newState).toEqual(initialState);
  });

  test('fetchIngredients.pending', () => {
    const newState = ingredientsReducer(initialState, fetchIngredients.pending(''));
    expect(newState).toEqual({ ...initialState, loading: true, error: null });
  });

  test('fetchIngredients.fulfilled', () => {
    const newState = ingredientsReducer(
      { ...initialState, loading: true },
      fetchIngredients.fulfilled(mockIngredients, '', undefined)
    );
    expect(newState).toEqual({
      ...initialState,
      loading: false,
      data: mockIngredients,
    });
  });

  test('fetchIngredients.rejected', () => {
    const errorMessage = 'Ошибка загрузки';
    const newState = ingredientsReducer(
      { ...initialState, loading: true },
      fetchIngredients.rejected(new Error(errorMessage), '', undefined)
    );
    expect(newState).toEqual({
      ...initialState,
      loading: false,
      error: errorMessage,
    });
  });
});
