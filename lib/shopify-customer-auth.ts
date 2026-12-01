import "server-only";

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";
import {
  createRemoteJWKSet,
  jwtVerify,
} from "jose";
import type {
  NextRequest,
  NextResponse,
} from "next/server";

export const SHOPIFY_CUSTOMER_SESSION_COOKIE =
  "tdd_shopify_customer_session";
export const SHOPIFY_OAUTH_PENDING_COOKIE =
  "tdd_shopify_oauth_pending";

const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
const PENDING_COOKIE_MAX_AGE = 60 * 10;
const MAX_COOKIE_VALUE_LENGTH = 3800;

export type ShopifyCustomerSession = {
  accessToken: string;
  refreshToken: string | null;
  idToken: string;
  accessTokenExpiresAt: number;
};

export type ShopifyPendingAuth = {
  state: string;
  nonce: string;
  returnTo: string;
  promptNone: boolean;
};

type ShopifyAuthConfig = {
  shopDomain: string;
  clientId: string;
  clientSecret: string;
  appUrl: string;
  redirectUri: string;
  logoutRedirectUri: string;
  scopes: string;
};

type OpenIdConfiguration = {
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint: string;
  jwks_uri: string;
  issuer: string;
};

type TokenResponse = {
  access_token?: string;
  refresh_token?: string;
  id_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
};

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value)
    throw new Error(
      `Missing ${name} in .env.local.`,
    );
  return value;
}

export function getShopifyAuthConfig(): ShopifyAuthConfig {
  const rawDomain = requiredEnv(
    "SHOPIFY_STORE_DOMAIN",
  );
  const shopDomain = rawDomain
    .replace(/^https?:\/\//i, "")
    .split("/")[0]
    .replace(/\/+$/, "")
    .toLowerCase();

  if (
    !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(
      shopDomain,
    )
  ) {
    throw new Error(
      "SHOPIFY_STORE_DOMAIN must be the permanent your-store.myshopify.com domain.",
    );
  }

  const appUrl = requiredEnv("APP_URL").replace(
    /\/+$/,
    "",
  );
  const parsedAppUrl = new URL(appUrl);
  if (parsedAppUrl.protocol !== "https:") {
    throw new Error(
      "APP_URL must use HTTPS. Use your deployed domain or an HTTPS development tunnel.",
    );
  }

  const redirectUri = requiredEnv(
    "SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI",
  );
  const logoutRedirectUri = requiredEnv(
    "SHOPIFY_CUSTOMER_ACCOUNT_LOGOUT_REDIRECT_URI",
  );

  if (
    new URL(redirectUri).origin !==
    parsedAppUrl.origin
  ) {
    throw new Error(
      "SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI must use the same origin as APP_URL.",
    );
  }
  if (
    new URL(logoutRedirectUri).origin !==
    parsedAppUrl.origin
  ) {
    throw new Error(
      "SHOPIFY_CUSTOMER_ACCOUNT_LOGOUT_REDIRECT_URI must use the same origin as APP_URL.",
    );
  }

  return {
    shopDomain,
    clientId: requiredEnv(
      "SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID",
    ),
    clientSecret: requiredEnv(
      "SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET",
    ),
    appUrl,
    redirectUri,
    logoutRedirectUri,
    scopes:
      process.env.SHOPIFY_CUSTOMER_ACCOUNT_SCOPES?.trim() ||
      "openid email customer-account-api:full",
  };
}

function getEncryptionKey(): Buffer {
  const secret = requiredEnv(
    "SHOPIFY_AUTH_SESSION_SECRET",
  );
  if (secret.length < 32) {
    throw new Error(
      "SHOPIFY_AUTH_SESSION_SECRET must be at least 32 characters long.",
    );
  }
  return createHash("sha256")
    .update(secret)
    .digest();
}

export function sealShopifyCookie(
  value: unknown,
): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    iv,
  );
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(value), "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([
    iv,
    authTag,
    encrypted,
  ]).toString("base64url");
}

export function unsealShopifyCookie<T>(
  value?: string,
): T | null {
  if (!value) return null;
  try {
    const payload = Buffer.from(
      value,
      "base64url",
    );
    if (payload.length < 29) return null;
    const iv = payload.subarray(0, 12);
    const authTag = payload.subarray(12, 28);
    const encrypted = payload.subarray(28);
    const decipher = createDecipheriv(
      "aes-256-gcm",
      getEncryptionKey(),
      iv,
    );
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]).toString("utf8");
    return JSON.parse(decrypted) as T;
  } catch {
    return null;
  }
}

function secureCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export function setShopifySessionCookie(
  response: NextResponse,
  session: ShopifyCustomerSession,
) {
  const value = sealShopifyCookie(session);
  if (value.length > MAX_COOKIE_VALUE_LENGTH) {
    throw new Error(
      "Shopify session is too large for a browser cookie. Use a server-side session store before going live.",
    );
  }
  response.cookies.set(
    SHOPIFY_CUSTOMER_SESSION_COOKIE,
    value,
    secureCookieOptions(SESSION_COOKIE_MAX_AGE),
  );
}

export function setShopifyPendingCookie(
  response: NextResponse,
  pending: ShopifyPendingAuth,
) {
  response.cookies.set(
    SHOPIFY_OAUTH_PENDING_COOKIE,
    sealShopifyCookie(pending),
    secureCookieOptions(PENDING_COOKIE_MAX_AGE),
  );
}

export function clearShopifyAuthCookies(
  response: NextResponse,
) {
  response.cookies.set(
    SHOPIFY_CUSTOMER_SESSION_COOKIE,
    "",
    {
      ...secureCookieOptions(0),
      maxAge: 0,
    },
  );
  response.cookies.set(
    SHOPIFY_OAUTH_PENDING_COOKIE,
    "",
    {
      ...secureCookieOptions(0),
      maxAge: 0,
    },
  );
}

export function readShopifyCustomerSession(
  request: NextRequest,
): ShopifyCustomerSession | null {
  const value = request.cookies.get(
    SHOPIFY_CUSTOMER_SESSION_COOKIE,
  )?.value;
  const session =
    unsealShopifyCookie<ShopifyCustomerSession>(
      value,
    );
  if (
    !session ||
    typeof session.accessToken !== "string" ||
    typeof session.idToken !== "string" ||
    typeof session.accessTokenExpiresAt !==
      "number"
  ) {
    return null;
  }
  return session;
}

export function readShopifyPendingAuth(
  request: NextRequest,
): ShopifyPendingAuth | null {
  const value = request.cookies.get(
    SHOPIFY_OAUTH_PENDING_COOKIE,
  )?.value;
  const pending =
    unsealShopifyCookie<ShopifyPendingAuth>(
      value,
    );
  if (
    !pending ||
    typeof pending.state !== "string" ||
    typeof pending.nonce !== "string" ||
    typeof pending.returnTo !== "string" ||
    typeof pending.promptNone !== "boolean"
  ) {
    return null;
  }
  return pending;
}

export function safeShopifyReturnTo(
  value: string | null | undefined,
): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//")
  ) {
    return "/account";
  }
  try {
    const parsed = new URL(
      value,
      "https://local.invalid",
    );
    if (parsed.origin !== "https://local.invalid")
      return "/account";
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/account";
  }
}

export async function getShopifyOpenIdConfiguration(): Promise<OpenIdConfiguration> {
  const { shopDomain } = getShopifyAuthConfig();
  const response = await fetch(
    `https://${shopDomain}/.well-known/openid-configuration`,
    { cache: "no-store" },
  );
  if (!response.ok) {
    throw new Error(
      `Shopify OpenID discovery failed (${response.status}).`,
    );
  }
  const config =
    (await response.json()) as Partial<OpenIdConfiguration>;
  if (
    !config.authorization_endpoint ||
    !config.token_endpoint ||
    !config.end_session_endpoint ||
    !config.jwks_uri ||
    !config.issuer
  ) {
    throw new Error(
      "Shopify returned an incomplete OpenID configuration.",
    );
  }
  return config as OpenIdConfiguration;
}

export async function verifyShopifyIdToken(
  idToken: string,
  expectedNonce: string,
): Promise<void> {
  const { clientId } = getShopifyAuthConfig();
  const config =
    await getShopifyOpenIdConfiguration();
  const jwks = createRemoteJWKSet(
    new URL(config.jwks_uri),
  );
  const { payload } = await jwtVerify(
    idToken,
    jwks,
    {
      issuer: config.issuer,
      audience: clientId,
    },
  );
  if (payload.nonce !== expectedNonce) {
    throw new Error(
      "Shopify login verification failed (nonce mismatch).",
    );
  }
}

function confidentialClientHeaders(
  clientId: string,
  clientSecret: string,
) {
  const credentials = Buffer.from(
    `${clientId}:${clientSecret}`,
  ).toString("base64");
  return {
    "Content-Type":
      "application/x-www-form-urlencoded",
    Authorization: `Basic ${credentials}`,
  };
}

export async function exchangeShopifyAuthorizationCode(
  code: string,
): Promise<ShopifyCustomerSession> {
  const auth = getShopifyAuthConfig();
  const openId =
    await getShopifyOpenIdConfiguration();
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: auth.clientId,
    redirect_uri: auth.redirectUri,
    code,
  });

  const response = await fetch(
    openId.token_endpoint,
    {
      method: "POST",
      headers: confidentialClientHeaders(
        auth.clientId,
        auth.clientSecret,
      ),
      body,
      cache: "no-store",
    },
  );
  const tokens =
    (await response.json()) as TokenResponse;

  if (
    !response.ok ||
    !tokens.access_token ||
    !tokens.id_token
  ) {
    throw new Error(
      tokens.error_description ||
        tokens.error ||
        `Shopify token exchange failed (${response.status}).`,
    );
  }

  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token || null,
    idToken: tokens.id_token,
    accessTokenExpiresAt:
      Date.now() +
      Math.max(
        60,
        Number(tokens.expires_in || 3600),
      ) *
        1000,
  };
}

export async function refreshShopifyCustomerSession(
  session: ShopifyCustomerSession,
): Promise<ShopifyCustomerSession> {
  if (
    session.accessTokenExpiresAt >
    Date.now() + 60_000
  )
    return session;
  if (!session.refreshToken) {
    throw new Error(
      "Shopify session expired. Please sign in again.",
    );
  }

  const auth = getShopifyAuthConfig();
  const openId =
    await getShopifyOpenIdConfiguration();
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: auth.clientId,
    refresh_token: session.refreshToken,
  });
  const response = await fetch(
    openId.token_endpoint,
    {
      method: "POST",
      headers: confidentialClientHeaders(
        auth.clientId,
        auth.clientSecret,
      ),
      body,
      cache: "no-store",
    },
  );
  const tokens =
    (await response.json()) as TokenResponse;

  if (!response.ok || !tokens.access_token) {
    throw new Error(
      tokens.error_description ||
        tokens.error ||
        "Your Shopify session expired. Please sign in again.",
    );
  }

  return {
    accessToken: tokens.access_token,
    refreshToken:
      tokens.refresh_token ||
      session.refreshToken,
    idToken: tokens.id_token || session.idToken,
    accessTokenExpiresAt:
      Date.now() +
      Math.max(
        60,
        Number(tokens.expires_in || 3600),
      ) *
        1000,
  };
}

export type ShopifyCustomerProfile = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
};

export async function getShopifyCustomerProfile(
  accessToken: string,
): Promise<ShopifyCustomerProfile> {
  const { shopDomain, appUrl } =
    getShopifyAuthConfig();
  const discoveryResponse = await fetch(
    `https://${shopDomain}/.well-known/customer-account-api`,
    { cache: "no-store" },
  );
  if (!discoveryResponse.ok) {
    throw new Error(
      `Shopify Customer Account API discovery failed (${discoveryResponse.status}).`,
    );
  }
  const apiConfig =
    (await discoveryResponse.json()) as {
      graphql_api?: string;
    };
  if (!apiConfig.graphql_api) {
    throw new Error(
      "Shopify did not return a Customer Account GraphQL URL.",
    );
  }

  const response = await fetch(
    apiConfig.graphql_api,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: accessToken,
        Origin: appUrl,
        "User-Agent":
          "TheDrippedDistrictHeadless/1.0",
      },
      body: JSON.stringify({
        query: `query CustomerProfile {
        customer {
          id
          firstName
          lastName
          emailAddress { emailAddress }
        }
      }`,
      }),
      cache: "no-store",
    },
  );

  const result = (await response.json()) as {
    data?: {
      customer?: {
        id?: string;
        firstName?: string | null;
        lastName?: string | null;
        emailAddress?: {
          emailAddress?: string | null;
        } | null;
      } | null;
    };
    errors?: Array<{ message?: string }>;
  };

  if (
    !response.ok ||
    result.errors?.length ||
    !result.data?.customer?.id
  ) {
    throw new Error(
      result.errors
        ?.map((error) => error.message)
        .filter(Boolean)
        .join("; ") ||
        `Could not read the Shopify customer profile (${response.status}).`,
    );
  }

  const customer = result.data.customer;
  return {
    id: customer.id!,
    firstName: customer.firstName ?? null,
    lastName: customer.lastName ?? null,
    email:
      customer.emailAddress?.emailAddress ?? null,
  };
}

export type ShopifyCustomerAddress = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  name: string | null;
  company: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  province: string | null;
  zip: string | null;
  country: string | null;
  phoneNumber: string | null;
  formatted: string[];
};

export type ShopifyCustomerOrderLine = {
  id: string;
  title: string;
  name: string;
  quantity: number;
  image: {
    url: string;
    altText: string | null;
  } | null;
};

export type ShopifyCustomerOrder = {
  id: string;
  name: string;
  confirmationNumber: string | null;
  createdAt: string;
  processedAt: string;
  financialStatus: string | null;
  fulfillmentStatus: string;
  totalPrice: {
    amount: string;
    currencyCode: string;
  };
  statusPageUrl: string;
  lineItems: ShopifyCustomerOrderLine[];
};

// Separate name is intentional: your existing ShopifyCustomerProfile type
// is already used by the original profile-only authentication helper.
export type ShopifyCustomerDashboardProfile = {
  id: string;
  displayName: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  imageUrl: string | null;
  creationDate: string;
  defaultAddress: ShopifyCustomerAddress | null;
  addresses: ShopifyCustomerAddress[];
};

export type ShopifyCustomerOrdersPage = {
  orders: ShopifyCustomerOrder[];
  pageInfo: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
};

export type ShopifyCustomerDashboard = {
  customer: ShopifyCustomerDashboardProfile;
  orders: ShopifyCustomerOrdersPage;
  ordersError: string | null;
};

type CustomerAccountApiConfig = {
  graphql_api?: string;
};

type CustomerAccountGraphQLResponse<T> = {
  data?: T;
  errors?: Array<{ message?: string }>;
};

type ShopifyCustomerOrderGraphQL = Omit<
  ShopifyCustomerOrder,
  "lineItems"
> & {
  lineItems: {
    nodes: ShopifyCustomerOrderLine[];
  };
};

async function getCustomerAccountGraphqlEndpoint(): Promise<string> {
  const { shopDomain } = getShopifyAuthConfig();
  const discoveryResponse = await fetch(
    `https://${shopDomain}/.well-known/customer-account-api`,
    { cache: "no-store" },
  );

  if (!discoveryResponse.ok) {
    throw new Error(
      `Shopify Customer Account API discovery failed (${discoveryResponse.status}).`,
    );
  }

  const apiConfig =
    (await discoveryResponse.json()) as CustomerAccountApiConfig;

  if (!apiConfig.graphql_api) {
    throw new Error(
      "Shopify did not return a Customer Account GraphQL URL.",
    );
  }

  // Shopify returns the versioned GraphQL URL through discovery.
  return apiConfig.graphql_api;
}

async function customerAccountGraphql<T>(
  accessToken: string,
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const { appUrl } = getShopifyAuthConfig();
  const endpoint =
    await getCustomerAccountGraphqlEndpoint();

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: accessToken,
      Origin: appUrl,
      "User-Agent":
        "TheDrippedDistrictHeadless/1.0",
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  const result =
    (await response.json()) as CustomerAccountGraphQLResponse<T>;

  if (
    !response.ok ||
    result.errors?.length ||
    !result.data
  ) {
    const messages = result.errors
      ?.map((error) => error.message)
      .filter(Boolean)
      .join("; ");

    throw new Error(
      messages ||
        `Shopify Customer Account API request failed (${response.status}).`,
    );
  }

  return result.data;
}

const CUSTOMER_ADDRESS_FIELDS = `
  id
  firstName
  lastName
  name
  company
  address1
  address2
  city
  province
  zip
  country
  phoneNumber
  formatted
`;

const CUSTOMER_ORDER_FIELDS = `
  id
  name
  confirmationNumber
  createdAt
  processedAt
  financialStatus
  fulfillmentStatus
  totalPrice { amount currencyCode }
  statusPageUrl
  lineItems(first: 3) {
    nodes {
      id
      title
      name
      quantity
      image { url altText }
    }
  }
`;

export async function getShopifyCustomerDashboard(
  accessToken: string,
): Promise<ShopifyCustomerDashboard> {
  const query = `
    query CustomerAccountDashboard {
      customer {
        id
        displayName
        firstName
        lastName
        emailAddress { emailAddress }
        phoneNumber { phoneNumber }
        imageUrl
        creationDate
        defaultAddress { ${CUSTOMER_ADDRESS_FIELDS} }
        addresses(first: 10) {
          nodes { ${CUSTOMER_ADDRESS_FIELDS} }
        }
      }
    }
  `;

  const data = await customerAccountGraphql<{
    customer: {
      id: string;
      displayName: string;
      firstName: string | null;
      lastName: string | null;
      emailAddress: {
        emailAddress: string | null;
      } | null;
      phoneNumber: {
        phoneNumber: string | null;
      } | null;
      imageUrl: string | null;
      creationDate: string;
      defaultAddress: ShopifyCustomerAddress | null;
      addresses: {
        nodes: ShopifyCustomerAddress[];
      };
    } | null;
  }>(accessToken, query);

  if (!data.customer?.id) {
    throw new Error(
      "Shopify did not return an authenticated customer profile.",
    );
  }

  const customer = data.customer;
  let orders: ShopifyCustomerOrdersPage = {
    orders: [],
    pageInfo: {
      hasNextPage: false,
      endCursor: null,
    },
  };
  let ordersError: string | null = null;

  // Keep the profile available even if order-reading permission is missing.
  try {
    orders = await getShopifyCustomerOrders(
      accessToken,
      null,
      8,
    );
  } catch (error) {
    ordersError =
      error instanceof Error
        ? error.message
        : "Shopify order history is not available for this account.";
  }

  return {
    customer: {
      id: customer.id,
      displayName: customer.displayName,
      firstName: customer.firstName ?? null,
      lastName: customer.lastName ?? null,
      email:
        customer.emailAddress?.emailAddress ??
        null,
      phone:
        customer.phoneNumber?.phoneNumber ?? null,
      imageUrl: customer.imageUrl ?? null,
      creationDate: customer.creationDate,
      defaultAddress:
        customer.defaultAddress ?? null,
      addresses: customer.addresses.nodes ?? [],
    },
    orders,
    ordersError,
  };
}

export async function getShopifyCustomerOrders(
  accessToken: string,
  after: string | null,
  first = 8,
): Promise<ShopifyCustomerOrdersPage> {
  const query = `
    query CustomerOrders($first: Int!, $after: String) {
      customer {
        orders(first: $first, after: $after, reverse: true) {
          nodes { ${CUSTOMER_ORDER_FIELDS} }
          pageInfo { hasNextPage endCursor }
        }
      }
    }
  `;

  const data = await customerAccountGraphql<{
    customer: {
      orders: {
        nodes: ShopifyCustomerOrderGraphQL[];
        pageInfo: {
          hasNextPage: boolean;
          endCursor: string | null;
        };
      };
    } | null;
  }>(accessToken, query, { first, after });

  if (!data.customer) {
    throw new Error(
      "Shopify could not verify the signed-in customer.",
    );
  }

  return {
    orders: data.customer.orders.nodes.map(
      ({ lineItems, ...order }) => ({
        ...order,
        lineItems: lineItems.nodes,
      }),
    ),
    pageInfo: data.customer.orders.pageInfo,
  };
}

export type ShopifyCustomerIdentity = {
  id: string;
  displayName: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  imageUrl: string | null;
};

export async function getShopifyCustomerIdentity(
  accessToken: string,
): Promise<ShopifyCustomerIdentity> {
  const data = await customerAccountGraphql<{
    customer: {
      id: string;
      displayName: string;
      firstName: string | null;
      lastName: string | null;
      emailAddress: {
        emailAddress: string | null;
      } | null;
      imageUrl: string | null;
    } | null;
  }>(
    accessToken,
    `query CustomerAccountIdentity {
      customer {
        id
        displayName
        firstName
        lastName
        emailAddress { emailAddress }
        imageUrl
      }
    }`,
  );

  if (!data.customer?.id) {
    throw new Error(
      "Shopify did not return an authenticated customer.",
    );
  }

  return {
    id: data.customer.id,
    displayName: data.customer.displayName,
    firstName: data.customer.firstName ?? null,
    lastName: data.customer.lastName ?? null,
    email:
      data.customer.emailAddress?.emailAddress ??
      null,
    imageUrl: data.customer.imageUrl ?? null,
  };
}
