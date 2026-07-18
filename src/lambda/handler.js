const { fetchSecret } = require('../utils/fetchSecret');
const crypto = require('crypto');

const lambdaFunc = async (event) => {
  console.log('Event: ', event);
  return {
    message: 'Hello world',
  };
};

const homeRoute = async (event) => {
  console.log('Home route event: ', event);
  return {
    statusCode: 200,
    body: JSON.stringify({ message: 'Welcome to the home route API!' }),
  };
};

const createProfileRoute = async (event) => {
  console.log('Create profile route event: ', event);
  const requestBody = JSON.parse(event.body ?? '{}');
  return {
    statusCode: 201,
    body: JSON.stringify({
      message: 'Profile created successfully!',
      username: requestBody.username,
    }),
  };
};

const welcomeRoute = async (event) => {
  const username = process.env.USERNAME || 'Guest';
  const message = username ? `Welcome ${username}!` : 'Welcome Guest!';
  return {
    statusCode: 201,
    body: JSON.stringify({
      message: message,
      username: username,
    }),
  };
};

const loginRoute = async (event) => {
  try {
    const { username } = JSON.parse(event.body ?? '{}');
    const secretValue = await fetchSecret(process.env.SECRET_ID);
    const { encryptionKey } = JSON.parse(secretValue);

    const hashedUsername = crypto
      .createHmac('sha256', encryptionKey)
      .update(username)
      .digest('hex');

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `User ${username} logged in successfully!`,
        username: hashedUsername,
      }),
    };
  } catch (error) {
    console.error('Error occurred while processing login request:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Something went wrong',
      }),
    };
  }
};

module.exports = {
  lambdaFunc,
  homeRoute,
  createProfileRoute,
  welcomeRoute,
  loginRoute,
};