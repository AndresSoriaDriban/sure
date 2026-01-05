#!/usr/bin/env node

/**
 * Quick test script to verify Sure API connection
 */

const SURE_API_KEY = "b4aed1265f2102ac22247c2149daff844278a9538e343cefbd9facba9b0bda08";
const SURE_BASE_URL = "http://91.98.206.235:3000";

async function testConnection() {
  console.log("Testing Sure API connection...");
  console.log(`URL: ${SURE_BASE_URL}`);
  console.log(`API Key: ${SURE_API_KEY.substring(0, 20)}...`);
  console.log("");

  try {
    // Test 1: Get accounts
    console.log("Test 1: Fetching accounts...");
    const accountsResponse = await fetch(`${SURE_BASE_URL}/api/v1/accounts?per_page=5`, {
      headers: {
        "X-Api-Key": SURE_API_KEY,
        "Accept": "application/json",
      },
    });

    if (!accountsResponse.ok) {
      throw new Error(`HTTP ${accountsResponse.status}: ${accountsResponse.statusText}`);
    }

    const accountsData = await accountsResponse.json();
    console.log(`✓ Successfully fetched ${accountsData.pagination.total_count} accounts`);

    if (accountsData.accounts.length > 0) {
      console.log(`  Example: ${accountsData.accounts[0].name} - ${accountsData.accounts[0].balance}`);
    }
    console.log("");

    // Test 2: Get categories
    console.log("Test 2: Fetching categories...");
    const categoriesResponse = await fetch(`${SURE_BASE_URL}/api/v1/categories?per_page=5`, {
      headers: {
        "X-Api-Key": SURE_API_KEY,
        "Accept": "application/json",
      },
    });

    if (!categoriesResponse.ok) {
      throw new Error(`HTTP ${categoriesResponse.status}: ${categoriesResponse.statusText}`);
    }

    const categoriesData = await categoriesResponse.json();
    console.log(`✓ Successfully fetched ${categoriesData.pagination.total_count} categories`);

    if (categoriesData.categories.length > 0) {
      console.log(`  Example: ${categoriesData.categories[0].name} (${categoriesData.categories[0].classification})`);
    }
    console.log("");

    // Test 3: Get API usage
    console.log("Test 3: Checking API usage...");
    const usageResponse = await fetch(`${SURE_BASE_URL}/api/v1/usage`, {
      headers: {
        "X-Api-Key": SURE_API_KEY,
        "Accept": "application/json",
      },
    });

    if (!usageResponse.ok) {
      throw new Error(`HTTP ${usageResponse.status}: ${usageResponse.statusText}`);
    }

    const usageData = await usageResponse.json();
    console.log(`✓ API Key: ${usageData.api_key.name}`);
    console.log(`  Scopes: ${usageData.api_key.scopes.join(", ")}`);
    console.log(`  Rate Limit: ${usageData.rate_limit.remaining}/${usageData.rate_limit.limit} remaining`);
    console.log("");

    console.log("✓ All tests passed! Your Sure API connection is working correctly.");
    console.log("");
    console.log("You can now use the MCP server with Claude Code.");

  } catch (error) {
    console.error("✗ Connection test failed:");
    console.error(error.message);
    console.error("");
    console.error("Troubleshooting steps:");
    console.error("1. Verify your Sure instance is running");
    console.error("2. Check that the API key is valid");
    console.error("3. Ensure the URL is correct and accessible");
    process.exit(1);
  }
}

testConnection();
