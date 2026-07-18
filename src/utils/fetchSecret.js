const {
  SecretsManagerClient,
  GetSecretValueCommand,
} = require('@aws-sdk/client-secrets-manager');

const secretsClient = new SecretsManagerClient({});

const fetchSecret = async (secretId) => {
  const command = new GetSecretValueCommand({ SecretId: secretId });

  try {
    const response = await secretsClient.send(command);
    return response.SecretString || '';
  } catch (error) {
    throw new Error(`Failed to fetch secret: ${error}`);
  }
};

module.exports = { fetchSecret };