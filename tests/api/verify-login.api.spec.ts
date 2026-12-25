/**
 * WHAT THIS FILE TESTS
 * POST /api/verifyLogin with the form parameters `email` and `password`:
 * valid and invalid credentials, missing parameters and letter case.
 * Unsupported HTTP methods are covered in method-not-allowed.api.spec.ts.
 */
import { expectApiMessage } from '../../src/api/assertions';
import { ApiMessage, ResponseCode } from '../../src/api/endpoints';
import { test } from '../../src/fixtures/api.fixture';

test.describe('Verify Login API', { tag: '@api' }, () => {
  test(
    '[API-LOGIN-01] valid credentials return "User exists!"',
    { tag: ['@smoke', '@regression'] },
    async ({ api, apiUser }) => {
      const result = await api.verifyLogin({ email: apiUser.email, password: apiUser.password });

      expectApiMessage(result, ResponseCode.OK, ApiMessage.userExists);
    },
  );

  test(
    '[API-LOGIN-02] wrong password returns 404',
    { tag: ['@regression', '@negative'] },
    async ({ api, apiUser }) => {
      const result = await api.verifyLogin({ email: apiUser.email, password: 'Wrong-Password-1' });

      expectApiMessage(result, ResponseCode.NOT_FOUND, ApiMessage.userNotFound);
    },
  );

  test(
    '[API-LOGIN-03] unregistered email returns 404 in the body, with HTTP status 200',
    {
      tag: ['@regression', '@negative'],
      annotation: {
        type: 'issue',
        description: 'BUG-001: errors arrive with HTTP 200; the real status is only in the body.',
      },
    },
    async ({ api }) => {
      const result = await api.verifyLogin({
        email: `nobody.${Date.now()}@example.com`,
        password: 'Any-Password-1',
      });

      expectApiMessage(result, ResponseCode.NOT_FOUND, ApiMessage.userNotFound);
    },
  );

  test(
    '[API-LOGIN-04] missing email returns 400',
    { tag: ['@regression', '@negative'] },
    async ({ api }) => {
      const result = await api.verifyLogin({ password: 'any-password' });

      expectApiMessage(result, ResponseCode.BAD_REQUEST, ApiMessage.loginParamMissing);
    },
  );

  test(
    '[API-LOGIN-05] missing password returns 400',
    { tag: ['@regression', '@negative'] },
    async ({ api, apiUser }) => {
      const result = await api.verifyLogin({ email: apiUser.email });

      expectApiMessage(result, ResponseCode.BAD_REQUEST, ApiMessage.loginParamMissing);
    },
  );

  test(
    '[API-LOGIN-06] no parameters at all returns 400',
    { tag: ['@regression', '@negative'] },
    async ({ api }) => {
      const result = await api.verifyLogin({});

      expectApiMessage(result, ResponseCode.BAD_REQUEST, ApiMessage.loginParamMissing);
    },
  );

  test(
    '[API-LOGIN-07] password is case-sensitive',
    { tag: ['@regression', '@edge'] },
    async ({ api, apiUser }) => {
      const result = await api.verifyLogin({
        email: apiUser.email,
        password: apiUser.password.toUpperCase(),
      });

      expectApiMessage(result, ResponseCode.NOT_FOUND, ApiMessage.userNotFound);
    },
  );

  test(
    '[API-LOGIN-08] email lookup is case-sensitive',
    {
      tag: ['@regression', '@edge'],
      annotation: {
        type: 'issue',
        description: 'BUG-005: the same email in upper case is treated as an unknown user.',
      },
    },
    async ({ api, apiUser }) => {
      const result = await api.verifyLogin({
        email: apiUser.email.toUpperCase(),
        password: apiUser.password,
      });

      // Documents current behaviour; most systems treat email addresses case-insensitively.
      expectApiMessage(result, ResponseCode.NOT_FOUND, ApiMessage.userNotFound);
    },
  );
});
