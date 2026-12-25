/**
 * WHAT THIS FILE IS
 * A list of every API endpoint name, every business status code and every
 * documented message. Tests use these names instead of typing strings, so a
 * typo is caught by TypeScript and a changed message is fixed in one place.
 */
/**
 * Endpoint paths relative to the API root (env.apiUrl).
 * Source: https://automationexercise.com/api_list
 */
export const Endpoint = {
  productsList: 'productsList',
  brandsList: 'brandsList',
  searchProduct: 'searchProduct',
  verifyLogin: 'verifyLogin',
  createAccount: 'createAccount',
  deleteAccount: 'deleteAccount',
  updateAccount: 'updateAccount',
  getUserDetailByEmail: 'getUserDetailByEmail',
} as const;

export type EndpointName = (typeof Endpoint)[keyof typeof Endpoint];

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

/**
 * Business status codes the API returns inside the JSON body ("responseCode").
 * The HTTP status of the response itself is 200 in every case; see ApiClient.
 */
export const ResponseCode = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
} as const;

/** Exact messages documented in the API list. Centralised so a wording change breaks in one place. */
export const ApiMessage = {
  methodNotSupported: 'This request method is not supported.',
  searchParamMissing: 'Bad request, search_product parameter is missing in POST request.',
  loginParamMissing: 'Bad request, email or password parameter is missing in POST request.',
  userExists: 'User exists!',
  userNotFound: 'User not found!',
  userCreated: 'User created!',
  userUpdated: 'User updated!',
  accountDeleted: 'Account deleted!',
  emailExists: 'Email already exists!',
  accountNotFound: 'Account not found!',
  userDetailNotFound: 'Account not found with this email, try another email!',
  emailParamMissingGet: 'Bad request, email parameter is missing in GET request.',
  emailParamMissingPost: 'Bad request, email parameter is missing in POST request.',
  nameParamMissingPost: 'Bad request, name parameter is missing in POST request.',
  passwordParamMissingPost: 'Bad request, password parameter is missing in POST request.',
  emailParamMissingDelete: 'Bad request, email parameter is missing in DELETE request.',
} as const;
