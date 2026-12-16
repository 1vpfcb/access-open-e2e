import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const loginUrl = /#\/auth\/login$/;

test.describe('QA-1 - Login', () => {
  test('TC-01 - Login page loads and displays all controls', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();

    await loginPage.expectLoginPage();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.forgotPasswordLink).toBeVisible();
  });

  test('TC-02 - Valid credentials sign in successfully', async ({ page }) => {
    const email = process.env.TEST_EMAIL;
    const password = process.env.TEST_PASSWORD;
    test.skip(!email || !password, 'TEST_EMAIL and TEST_PASSWORD must be set');
    
    const loginPage = new LoginPage(page);
    await loginPage.open();

    await loginPage.login(email!, password!);

    await expect(page).not.toHaveURL(loginUrl);
  });

  test('TC-08 - Forgot password link opens password reset page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();

    await loginPage.openForgotPassword();

    await expect(page).toHaveURL(/#\/auth\/password-new$/);
  });
});

test.describe('KAN-2 - Negative login validation', () => {
  const scenarios = [
    {
      id: 'TC-03',
      title: 'rejects an invalid email format',
      email: 'not-an-email',
      password: 'definitely-wrong-password',
      error: 'validEmail',
    },
    {
      id: 'TC-04',
      title: 'shows required error when email is empty',
      email: '',
      password: 'definitely-wrong-password',
      error: 'emailRequired',
    },
    {
      id: 'TC-05',
      title: 'shows required error when password is empty',
      email: process.env.TEST_EMAIL,
      password: '',
      error: 'passwordRequired',
    },
    {
      id: 'TC-06',
      title: 'rejects an unregistered email',
      email: 'notregistered@example.com',
      password: 'definitely-wrong-password',
      error: 'invalidCredentials',
    },
    {
      id: 'TC-07',
      title: 'rejects an incorrect password',
      email: process.env.TEST_EMAIL,
      password: 'definitely-wrong-password',
      error: 'invalidCredentials',
    },
  ] as const;

  for (const scenario of scenarios) {
    test(`${scenario.id} - ${scenario.title}`, { tag: '@KAN-2' }, async ({ page }) => {
      if (scenario.email === process.env.TEST_EMAIL && !process.env.TEST_EMAIL) {
        test.skip(true, 'TEST_EMAIL must be set');
      }

      const loginPage = new LoginPage(page);
      await loginPage.open();
      await loginPage.login(scenario.email ?? '', scenario.password);

      await expect(page).toHaveURL(loginUrl);

      if (scenario.error === 'validEmail') {
        await expect(loginPage.validEmailError).toBeVisible();
      } else if (scenario.error === 'emailRequired') {
        await expect(loginPage.emailRequiredError).toBeVisible();
      } else if (scenario.error === 'passwordRequired') {
        await expect(loginPage.passwordRequiredError).toBeVisible();
      } else if (scenario.id === 'TC-06') {
        await expect(loginPage.invalidCredentialsError).toHaveText('Incorrect email or password.');
      } else {
        await expect(loginPage.invalidCredentialsError).toBeVisible();
      }
    });
  }
});
