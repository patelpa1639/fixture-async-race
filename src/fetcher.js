let fetchCount = 0;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchData(key) {
  await delay(50);
  fetchCount++;
  return "value-" + key;
}

function getFetchCount() {
  return fetchCount;
}

function resetFetchCount() {
  fetchCount = 0;
}

module.exports = { fetchData, getFetchCount, resetFetchCount };
