/**
 * WHAT THIS FILE TESTS
 * The account endpoints: createAccount, getUserDetailByEmail, updateAccount
 * and deleteAccount. Covers the full lifecycle, every documented error
 * message, whether the stored data comes back unchanged, and the weaknesses of
 * the API (BUG-003, BUG-005, BUG-007, BUG-013, BUG-015).
 */
import { expectApiMessage, expectResponseCode, expectSchema } from '../../src/api/assertions';
import { ApiMessage, Endpoint, ResponseCode } from '../../src/api/endpoints';
import { UserDetailResponseSchema } from '../../src/api/schemas';
import { expect, test } from '../../src/fixtures/api.fixture';
import { buildUser } from '../../src/utils/userFactory';

/** The user as a form body, without the given fields (to simulate missing parameters). */
function formWithout(
  user: ReturnType<typeof buildUser>,
  ...fields: string[]
): Record<string, string> {
  const form: Record<string, string> = { ...user };
  for (const field of fields) {
    delete form[field];
  }
  return form;
}

test.describe('Account API: lifecycle', { tag: '@api' }, () => {
  test(
    '[API-ACCOUNT-01] create → read → update → read → delete',
    { tag: '@regression' },
    async ({ api, cleanupAccount }) => {
      const user = buildUser();
      // Safety net: if any step fails, teardown still removes the account.
      cleanupAccount(user);

      await test.step('createAccount returns 201', async () => {
        expectApiMessage(
          await api.createAccount(user),
          ResponseCode.CREATED,
          ApiMessage.userCreated,
        );
      });

      await test.step('getUserDetailByEmail returns the created user', async () => {
        const result = await api.getUserDetailByEmail(user.email);
        expectResponseCode(result, ResponseCode.OK);
        const { user: detail } = expectSchema(UserDetailResponseSchema, result.body);
        expect(detail).toMatchObject({ name: user.name, email: user.email });
      });

      const updated = { ...user, name: `${user.name} Updated`, city: 'Istanbul' };

      await test.step('updateAccount returns 200', async () => {
        expectApiMessage(await api.updateAccount(updated), ResponseCode.OK, ApiMessage.userUpdated);
      });

      await test.step('getUserDetailByEmail reflects the update', async () => {
        const result = await api.getUserDetailByEmail(user.email);
        expectResponseCode(result, ResponseCode.OK);
        const { user: detail } = expectSchema(UserDetailResponseSchema, result.body);
        expect(detail).toMatchObject({ name: updated.name, city: updated.city });
      });

      await test.step('deleteAccount returns 200', async () => {
        const result = await api.deleteAccount({ email: user.email, password: user.password });
        expectApiMessage(result, ResponseCode.OK, ApiMessage.accountDeleted);
      });

      await test.step('deleted user can no longer log in', async () => {
        const result = await api.verifyLogin({ email: user.email, password: user.password });
        expectApiMessage(result, ResponseCode.NOT_FOUND, ApiMessage.userNotFound);
      });
    },
  );
});

test.describe('Account API: createAccount', { tag: '@api' }, () => {
  test(
    '[API-ACCOUNT-02] an already registered email returns 400',
    { tag: ['@regression', '@negative'] },
    async ({ api, apiUser }) => {
      const result = await api.createAccount(buildUser({ email: apiUser.email }));

      expectApiMessage(result, ResponseCode.BAD_REQUEST, ApiMessage.emailExists);
    },
  );

  test(
    '[API-ACCOUNT-03] missing email parameter returns 400',
    { tag: ['@regression', '@negative'] },
    async ({ api }) => {
      const result = await api.send(
        'POST',
        Endpoint.createAccount,
        formWithout(buildUser(), 'email'),
      );

      expectApiMessage(result, ResponseCode.BAD_REQUEST, ApiMessage.emailParamMissingPost);
    },
  );

  test(
    '[API-ACCOUNT-04] missing name parameter returns 400',
    { tag: ['@regression', '@negative'] },
    async ({ api, cleanupAccount }) => {
      const user = buildUser();
      cleanupAccount(user);

      const result = await api.send('POST', Endpoint.createAccount, formWithout(user, 'name'));

      expectApiMessage(result, ResponseCode.BAD_REQUEST, ApiMessage.nameParamMissingPost);
    },
  );

  test(
    '[API-ACCOUNT-05] a one-character password and a non-numeric phone are accepted',
    {
      tag: ['@regression', '@edge', '@security'],
      annotation: {
        type: 'issue',
        description: 'BUG-003: no password policy and no format validation of the mobile number.',
      },
    },
    async ({ api, cleanupAccount }) => {
      const user = buildUser({ password: 'a', mobile_number: 'abc' });
      cleanupAccount(user);

      // Documents current behaviour; a real shop would reject both values.
      expectApiMessage(await api.createAccount(user), ResponseCode.CREATED, ApiMessage.userCreated);
      expectApiMessage(
        await api.verifyLogin({ email: user.email, password: 'a' }),
        ResponseCode.OK,
        ApiMessage.userExists,
      );
    },
  );

  test(
    '[API-ACCOUNT-14] missing password parameter returns 400',
    { tag: ['@regression', '@negative'] },
    async ({ api }) => {
      const result = await api.send(
        'POST',
        Endpoint.createAccount,
        formWithout(buildUser(), 'password'),
      );

      expectApiMessage(result, ResponseCode.BAD_REQUEST, ApiMessage.passwordParamMissingPost);
    },
  );

  test(
    '[API-ACCOUNT-15] an invalid email and an impossible birth date are accepted',
    {
      tag: ['@regression', '@edge'],
      annotation: {
        type: 'issue',
        description: 'BUG-015: createAccount does not check the email or the birth date.',
      },
    },
    async ({ api, cleanupAccount }) => {
      const user = buildUser({ birth_date: '45', birth_month: '13', birth_year: '3000' });
      user.email = user.email.replace('@', '.');
      cleanupAccount(user);

      // Documents current behaviour; the signup page blocks such an email only in the browser.
      expectApiMessage(await api.createAccount(user), ResponseCode.CREATED, ApiMessage.userCreated);
    },
  );

  test(
    '[API-ACCOUNT-16] the same email in upper case creates a second account',
    {
      tag: ['@regression', '@edge'],
      annotation: { type: 'issue', description: 'BUG-005: email lookup is case-sensitive.' },
    },
    async ({ api, apiUser, cleanupAccount }) => {
      const duplicate = buildUser({ email: apiUser.email.toUpperCase() });
      cleanupAccount(duplicate);

      // Documents current behaviour; "Email already exists!" (400) would be correct.
      expectApiMessage(
        await api.createAccount(duplicate),
        ResponseCode.CREATED,
        ApiMessage.userCreated,
      );
    },
  );
});

test.describe('Account API: getUserDetailByEmail', { tag: '@api' }, () => {
  test(
    '[API-ACCOUNT-06] unknown email returns 404',
    { tag: ['@regression', '@negative'] },
    async ({ api }) => {
      const result = await api.getUserDetailByEmail(`nobody.${Date.now()}@example.com`);

      expectApiMessage(result, ResponseCode.NOT_FOUND, ApiMessage.userDetailNotFound);
    },
  );

  test(
    '[API-ACCOUNT-07] missing email parameter returns 400',
    { tag: ['@regression', '@negative'] },
    async ({ api }) => {
      const result = await api.send('GET', Endpoint.getUserDetailByEmail);

      expectApiMessage(result, ResponseCode.BAD_REQUEST, ApiMessage.emailParamMissingGet);
    },
  );

  test(
    '[API-ACCOUNT-08] response names the birth day differently from the request',
    {
      tag: ['@regression', '@edge'],
      annotation: {
        type: 'issue',
        description: 'BUG-007: createAccount takes "birth_date"; the response returns "birth_day".',
      },
    },
    async ({ api, apiUser }) => {
      const result = await api.getUserDetailByEmail(apiUser.email);

      expectResponseCode(result, ResponseCode.OK);
      const { user } = expectSchema(UserDetailResponseSchema, result.body);
      expect(user).toHaveProperty('birth_day', apiUser.birth_date);
      expect(user).not.toHaveProperty('birth_date');
    },
  );

  test(
    '[API-ACCOUNT-17] every stored field comes back exactly as it was sent',
    { tag: ['@regression', '@edge'] },
    async ({ api, cleanupAccount }) => {
      // Accents, quotes and markup are the values most likely to be damaged on the way.
      const user = buildUser({
        name: 'Zoë Öztürk',
        firstname: 'Zoë',
        lastname: "Öztürk-O'Neil",
        company: 'Müller & Søn "Ltd" <b>',
        city: 'São Paulo',
        state: 'İstanbul',
      });
      cleanupAccount(user);
      expectApiMessage(await api.createAccount(user), ResponseCode.CREATED, ApiMessage.userCreated);

      const result = await api.getUserDetailByEmail(user.email);

      expectResponseCode(result, ResponseCode.OK);
      const { user: detail } = expectSchema(UserDetailResponseSchema, result.body);
      // createAccount also accepts mobile_number, but this endpoint does not return it.
      expect(detail).toMatchObject({
        name: user.name,
        email: user.email,
        title: user.title,
        birth_day: user.birth_date,
        birth_month: user.birth_month,
        birth_year: user.birth_year,
        first_name: user.firstname,
        last_name: user.lastname,
        company: user.company,
        address1: user.address1,
        address2: user.address2,
        country: user.country,
        state: user.state,
        city: user.city,
        zipcode: user.zipcode,
      });
    },
  );

  test(
    '[API-ACCOUNT-18] account details never contain the password',
    { tag: ['@regression', '@security'] },
    async ({ api, apiUser }) => {
      const result = await api.getUserDetailByEmail(apiUser.email);

      expectResponseCode(result, ResponseCode.OK);
      expect(result.body).not.toHaveProperty('user.password');
      expect(JSON.stringify(result.body)).not.toContain(apiUser.password);
    },
  );

  test(
    '[API-ACCOUNT-19] personal data can be read with only an email address',
    {
      tag: ['@regression', '@edge', '@security'],
      annotation: {
        type: 'issue',
        description: 'BUG-013: getUserDetailByEmail needs no login.',
      },
    },
    async ({ api, apiUser }) => {
      // `api` is anonymous: no password, token or cookie goes with this request.
      const result = await api.getUserDetailByEmail(apiUser.email);

      // Documents current behaviour; a real shop would answer only the account's owner.
      expectResponseCode(result, ResponseCode.OK);
      const { user } = expectSchema(UserDetailResponseSchema, result.body);
      expect(user).toMatchObject({
        first_name: apiUser.firstname,
        last_name: apiUser.lastname,
        address1: apiUser.address1,
        zipcode: apiUser.zipcode,
        birth_year: apiUser.birth_year,
      });
    },
  );
});

test.describe('Account API: updateAccount and deleteAccount', { tag: '@api' }, () => {
  test(
    '[API-ACCOUNT-09] updating an unknown account returns 404',
    { tag: ['@regression', '@negative'] },
    async ({ api }) => {
      const result = await api.updateAccount(buildUser());

      expectApiMessage(result, ResponseCode.NOT_FOUND, ApiMessage.accountNotFound);
    },
  );

  test(
    '[API-ACCOUNT-10] updating with a wrong password returns 404 and changes nothing',
    { tag: ['@regression', '@negative', '@security'] },
    async ({ api, apiUser }) => {
      const result = await api.updateAccount({
        ...apiUser,
        password: 'Wrong-Password-1',
        name: 'Hijacked Name',
      });

      expectApiMessage(result, ResponseCode.NOT_FOUND, ApiMessage.accountNotFound);
      const detail = expectSchema(
        UserDetailResponseSchema,
        (await api.getUserDetailByEmail(apiUser.email)).body,
      );
      expect(detail.user.name).toBe(apiUser.name);
    },
  );

  test(
    '[API-ACCOUNT-11] deleting with a wrong password returns 404 and keeps the account',
    { tag: ['@regression', '@negative', '@security'] },
    async ({ api, apiUser }) => {
      const result = await api.deleteAccount({
        email: apiUser.email,
        password: 'Wrong-Password-1',
      });

      expectApiMessage(result, ResponseCode.NOT_FOUND, ApiMessage.accountNotFound);
      expectApiMessage(
        await api.verifyLogin({ email: apiUser.email, password: apiUser.password }),
        ResponseCode.OK,
        ApiMessage.userExists,
      );
    },
  );

  test(
    '[API-ACCOUNT-12] missing email parameter on delete returns 400',
    { tag: ['@regression', '@negative'] },
    async ({ api }) => {
      const result = await api.send('DELETE', Endpoint.deleteAccount);

      expectApiMessage(result, ResponseCode.BAD_REQUEST, ApiMessage.emailParamMissingDelete);
    },
  );

  test(
    '[API-ACCOUNT-13] deleting the same account twice returns 404 the second time',
    { tag: ['@regression', '@edge'] },
    async ({ api, apiUser }) => {
      const credentials = { email: apiUser.email, password: apiUser.password };

      expectApiMessage(
        await api.deleteAccount(credentials),
        ResponseCode.OK,
        ApiMessage.accountDeleted,
      );
      expectApiMessage(
        await api.deleteAccount(credentials),
        ResponseCode.NOT_FOUND,
        ApiMessage.accountNotFound,
      );
    },
  );
});
