import { test, expect, type Page } from '@playwright/test';

type TTestIngredient = { id: string; name: string };

const BUN_1: TTestIngredient = {
  id: '6acd6b8163765e371c0bd9eb',
  name: 'Краторная булка N-200i',
};
const BUN_2: TTestIngredient = {
  id: '6acd6b8163765e241c0bd9ec',
  name: 'Флюоресцентная булка R2-D3',
};
const MAIN: TTestIngredient = {
  id: '6acd6b8163765e96530bd9f0',
  name: 'Биокотлета из марсианской Магнолии',
};
const SAUCE: TTestIngredient = {
  id: '6acd6b8163765e05c50bd9f1',
  name: 'Соус Spicy-X',
};

const addIngredient = async (page: Page, ingredient: TTestIngredient): Promise<void> => {
  await page
    .getByTestId(`ingredient-card-${ingredient.id}`)
    .getByRole('button', { name: 'Добавить' })
    .click();
};

const openIngredientModal = async (
  page: Page,
  ingredient: TTestIngredient
): Promise<void> => {
  await page.getByTestId(`ingredient-card-${ingredient.id}`).getByRole('link').click();
};

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/ingredients',
      update: false,
    });

    await page.goto('/');
    await expect(page.getByTestId(`ingredient-card-${BUN_1.id}`)).toBeVisible();
  });

  test.describe('добавление ингредиентов', () => {
    test('добавляет булку в конструктор', async ({ page }) => {
      await addIngredient(page, BUN_1);

      await expect(page.getByTestId('constructor-bun-top')).toContainText(
        `${BUN_1.name} (верх)`
      );
      await expect(page.getByTestId('constructor-bun-bottom')).toContainText(
        `${BUN_1.name} (низ)`
      );
    });

    test('заменяет булку, а не добавляет вторую', async ({ page }) => {
      await addIngredient(page, BUN_1);
      await addIngredient(page, BUN_2);

      await expect(page.getByTestId('constructor-bun-top')).toContainText(BUN_2.name);
      await expect(page.getByTestId('constructor-bun-top')).not.toContainText(
        BUN_1.name
      );
      await expect(page.getByTestId('constructor-bun-bottom')).toContainText(BUN_2.name);
    });

    test('добавляет начинку и соус', async ({ page }) => {
      await addIngredient(page, MAIN);
      await addIngredient(page, SAUCE);

      await expect(page.getByTestId('constructor-ingredients')).toContainText(MAIN.name);
      await expect(page.getByTestId('constructor-ingredients')).toContainText(
        SAUCE.name
      );
    });
  });

  test.describe('модальное окно ингредиента', () => {
    test('открывается по клику на ингредиент', async ({ page }) => {
      await openIngredientModal(page, BUN_1);

      await expect(page.getByTestId('modal')).toBeVisible();
      await expect(page.getByTestId('modal')).toContainText(BUN_1.name);
    });

    test('закрывается по клику на крестик', async ({ page }) => {
      await openIngredientModal(page, BUN_1);
      await expect(page.getByTestId('modal')).toBeVisible();

      await page.getByTestId('modal-close-button').click();

      await expect(page.getByTestId('modal')).not.toBeVisible();
    });

    test('закрывается по клику на оверлей', async ({ page }) => {
      await openIngredientModal(page, BUN_1);
      await expect(page.getByTestId('modal-overlay')).toBeVisible();

      await page.getByTestId('modal-overlay').click({ position: { x: 10, y: 10 } });

      await expect(page.getByTestId('modal')).not.toBeVisible();
    });
  });
});

// создание заказа

const ORDER_NUMBER = 777777;

test.describe('Создание заказа', () => {
  test.beforeEach(async ({ context, page }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/ingredients',
      update: false,
    });
    await page.routeFromHAR('./tests/hars/order.har', {
      url: '**/auth/user',
      update: false,
    });
    await page.routeFromHAR('./tests/hars/order.har', {
      url: '**/orders',
      update: false,
    });

    await context.addCookies([
      {
        name: 'accessToken',
        value: 'mock-access-token',
        domain: 'localhost',
        path: '/',
      },
    ]);

    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'mock-refresh-token');
    });

    await page.goto('/');
    await expect(page.getByTestId(`ingredient-card-${BUN_1.id}`)).toBeVisible();
  });

  test('оформляет заказ, показывает номер и очищает конструктор', async ({ page }) => {
    await addIngredient(page, BUN_1);
    await addIngredient(page, MAIN);
    await addIngredient(page, SAUCE);

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(page.getByTestId('modal')).toBeVisible();
    await expect(page.getByTestId('order-number')).toHaveText(String(ORDER_NUMBER));

    await expect(page.getByTestId('constructor-bun-top')).not.toBeVisible();
    await expect(page.getByTestId('constructor-ingredients')).not.toContainText(
      MAIN.name
    );
    await expect(page.getByTestId('constructor-ingredients')).not.toContainText(
      SAUCE.name
    );

    await page.getByTestId('modal-close-button').click();
    await expect(page.getByTestId('modal')).not.toBeVisible();
  });
});
