export const ZENODO_CONFIG = {
  baseUrl: process.env.NODE_ENV === 'production' 
    ? 'https://zenodo.org/api' 
    : 'https://sandbox.zenodo.org/api',
  accessToken: process.env.ZENODO_ACCESS_TOKEN,
};

export const ZENODO_ENDPOINTS = {
  depositions: '/deposit/depositions',
  files: (id: string) => `/deposit/depositions/${id}/files`,
  publish: (id: string) => `/deposit/depositions/${id}/actions/publish`,
};