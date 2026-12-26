export const PAGE_DATA_ACCELERATION_KEY = 'usePageDataAcceleration';

export function pageDataAccelerationEnabled(value) {
  return value === undefined || value === true;
}

export async function readPageDataAcceleration() {
  const settings = await chrome.storage.local.get(PAGE_DATA_ACCELERATION_KEY);
  return pageDataAccelerationEnabled(settings[PAGE_DATA_ACCELERATION_KEY]);
}
