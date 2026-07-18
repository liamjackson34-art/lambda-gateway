#!/usr/bin/env node
const cdk = require('aws-cdk-lib/core');
const { LambdaGatewayStack } = require('../lib/lambda-gateway-stack');
const { SecretsStack } = require('../lib/secrets-stack');

const app = new cdk.App();

const secretsStack = new SecretsStack(app, 'SecretsStack');

const lambdaStack = new LambdaGatewayStack(app, 'LambdaGatewayStack', {
  secretsStack,
});

lambdaStack.addDependency(secretsStack);