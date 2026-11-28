import { describe, expect, test } from '@jest/globals';

import {
  burgerConstructorReducer,
  addIngredient,
  removeIngredient,
  clearConstructor,
  handleCloseOrderModal,
  moveIngredientsUp,
  moveIngredientsDown,
  orderBurger,
} from '@services/slices/constructor';

import type { TConstructorIngredient, TOrder } from '@utils/types';

const bun: TConstructorIngredient = {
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
  id: 'bun-1',
};

const ingredient1: TConstructorIngredient = {
  _id: '2',
  name: 'Соус',
  type: 'sauce',
  proteins: 30,
  fat: 20,
  carbohydrates: 40,
  calories: 30,
  price: 90,
  image: 'sauce.png',
  image_mobile: 'sauce_mobile.png',
  image_large: 'sauce_large.png',
  id: 'ing-1',
};

const ingredient2: TConstructorIngredient = {
  _id: '3',
  name: 'Начинка',
  type: 'main',
  proteins: 420,
  fat: 142,
  carbohydrates: 242,
  calories: 4242,
  price: 424,
  image: 'main.png',
  image_mobile: 'main_mobile.png',
  image_large: 'main_large.png',
  id: 'ing-2',
};

const mockOrder: TOrder = {
  _id: 'order-1',
  ingredients: [bun._id, ingredient1._id],
  status: 'done',
  name: 'Тестовый бургер',
  createdAt: '2026-11-28T12:00:00.000Z',
  updatedAt: '2026-11-28T12:00:00.000Z',
  number: 777777,
};

const initialState = {
  bun: null,
  ingredients: [] as TConstructorIngredient[],
  orderRequest: false,
  orderModalData: null,
};

describe('тесты редьюсера burgerConstructor', () => {
  test('экшен, несуществующий в приложении', () => {
    const newState = burgerConstructorReducer(undefined, { type: 'UNKNOWN' });
    expect(newState).toEqual(initialState);
  });

  describe('простые экшены', () => {
    test('addIngredient — булка заменяет предыдущую', () => {
      const stateWithBun = { ...initialState, bun };

      const newBunIngredient = {
        _id: '1',
        name: 'Булка новая',
        type: 'bun',
        proteins: 80,
        fat: 24,
        carbohydrates: 53,
        calories: 420,
        price: 1255,
        image: 'image.png',
        image_mobile: 'image_mobile.png',
        image_large: 'image_large.png',
      };

      const newState = burgerConstructorReducer(
        stateWithBun,
        addIngredient(newBunIngredient)
      );

      expect(newState.bun).toEqual(
        expect.objectContaining({
          _id: '1',
          name: 'Булка новая',
          type: 'bun',
          price: 1255,
        })
      );
      expect(newState.bun?.id).toBeDefined();
    });

    test('addIngredient — начинка добавляется в список', () => {
      const sauceIngredient = {
        _id: '2',
        name: 'Соус',
        type: 'sauce',
        proteins: 30,
        fat: 20,
        carbohydrates: 40,
        calories: 30,
        price: 90,
        image: 'sauce.png',
        image_mobile: 'sauce_mobile.png',
        image_large: 'sauce_large.png',
      };

      const newState = burgerConstructorReducer(
        initialState,
        addIngredient(sauceIngredient)
      );

      expect(newState.ingredients).toHaveLength(1);
      expect(newState.ingredients[0]).toEqual(
        expect.objectContaining({
          _id: '2',
          name: 'Соус',
          type: 'sauce',
        })
      );
      expect(newState.ingredients[0]?.id).toBeDefined();
    });

    test('removeIngredient — удаляет ингредиент по id', () => {
      const stateWithIngredients = {
        ...initialState,
        ingredients: [ingredient1, ingredient2],
      };
      const newState = burgerConstructorReducer(
        stateWithIngredients,
        removeIngredient(ingredient1.id)
      );
      expect(newState.ingredients).toHaveLength(1);
      expect(newState.ingredients[0]).toEqual(ingredient2);
    });

    test('clearConstructor — очищает булку и ингредиенты', () => {
      const fullState = {
        ...initialState,
        bun,
        ingredients: [ingredient1, ingredient2],
      };
      const newState = burgerConstructorReducer(fullState, clearConstructor());
      expect(newState.bun).toBeNull();
      expect(newState.ingredients).toHaveLength(0);
    });

    test('handleCloseOrderModal — закрывает модалку заказа', () => {
      const stateWithModal = {
        ...initialState,
        orderModalData: mockOrder,
        orderRequest: true,
      };
      const newState = burgerConstructorReducer(stateWithModal, handleCloseOrderModal());
      expect(newState.orderModalData).toBeNull();
      expect(newState.orderRequest).toBe(false);
    });

    test('moveIngredientsUp — перемещает ингредиент вверх', () => {
      const stateWithIngredients = {
        ...initialState,
        ingredients: [ingredient1, ingredient2],
      };
      const newState = burgerConstructorReducer(
        stateWithIngredients,
        moveIngredientsUp(1)
      );
      expect(newState.ingredients[0]).toEqual(ingredient2);
      expect(newState.ingredients[1]).toEqual(ingredient1);
    });

    test('moveIngredientsDown — перемещает ингредиент вниз', () => {
      const stateWithIngredients = {
        ...initialState,
        ingredients: [ingredient1, ingredient2],
      };
      const newState = burgerConstructorReducer(
        stateWithIngredients,
        moveIngredientsDown(0)
      );
      expect(newState.ingredients[0]).toEqual(ingredient2);
      expect(newState.ingredients[1]).toEqual(ingredient1);
    });
  });

  describe('асинхронные экшены', () => {
    test('orderBurger.pending — устанавливает orderRequest в true', () => {
      const newState = burgerConstructorReducer(
        initialState,
        orderBurger.pending('', [bun._id, ingredient1._id])
      );
      expect(newState.orderRequest).toBe(true);
    });

    test('orderBurger.fulfilled — сохраняет заказ, очищает конструктор', () => {
      const stateWithBurger = {
        ...initialState,
        bun,
        ingredients: [ingredient1],
        orderRequest: true,
      };
      const newState = burgerConstructorReducer(
        stateWithBurger,
        orderBurger.fulfilled(
          { success: true, order: mockOrder, name: 'Тестовый бургер' },
          '',
          [bun._id, ingredient1._id]
        )
      );
      expect(newState.orderRequest).toBe(false);
      expect(newState.orderModalData).toEqual(mockOrder);
      expect(newState.bun).toBeNull();
      expect(newState.ingredients).toHaveLength(0);
    });

    test('orderBurger.rejected — сбрасывает orderRequest в false', () => {
      const stateWithRequest = {
        ...initialState,
        orderRequest: true,
      };
      const newState = burgerConstructorReducer(
        stateWithRequest,
        orderBurger.rejected(null, '', [bun._id, ingredient1._id])
      );
      expect(newState.orderRequest).toBe(false);
    });
  });
});
