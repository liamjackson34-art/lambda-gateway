const cdk = require('aws-cdk-lib/core');
const { Construct } = require('constructs');
const lambda = require('aws-cdk-lib/aws-lambda');
const { NodejsFunction } = require('aws-cdk-lib/aws-lambda-nodejs');
const path = require('path');
const apigateway = require('aws-cdk-lib/aws-apigatewayv2');
const apiIntegrations = require('aws-cdk-lib/aws-apigatewayv2-integrations');
const iam = require('aws-cdk-lib/aws-iam');

class LambdaGatewayStack extends cdk.Stack {
  constructor(scope, id, props) {
    super(scope, id, props);
    this.secretsStack = props.secretsStack;

    const exampleLambda = new NodejsFunction(this, 'ExampleLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, '../src/lambda/handler.js'),
      handler: 'lambdaFunc',
      functionName: `${this.stackName}-example-lambda`,
    });

    new cdk.CfnOutput(this, 'ExampleLambdaArn', {
      value: exampleLambda.functionArn,
      description: 'ARN of the example Lambda function',
    });

    const homeLambda = new NodejsFunction(this, 'HomeLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, '../src/lambda/handler.js'),
      handler: 'homeRoute',
      functionName: `${this.stackName}-home-route-lambda`,
    });

    const httpApi = new apigateway.HttpApi(this, 'FirstApi', {
      apiName: 'FirstApi',
      description: 'API Gateway for Lambda integration with CDK',
      corsPreflight: {
        allowOrigins: ['*'],
        allowMethods: [apigateway.CorsHttpMethod.ANY],
        allowHeaders: ['*'],
      },
    });

    httpApi.addRoutes({
      path: '/',
      methods: [apigateway.HttpMethod.GET],
      integration: new apiIntegrations.HttpLambdaIntegration(
        'HomeIntegration',
        homeLambda
      ),
    });

    new cdk.CfnOutput(this, 'HttpApiUrl', {
      value: httpApi.url ?? '',
      description: 'URL of the HTTP API',
    });

    const createProfileLambda = new NodejsFunction(this, 'CreateProfileLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, '../src/lambda/handler.js'),
      handler: 'createProfileRoute',
      functionName: `${this.stackName}-profile-lambda`,
    });

    httpApi.addRoutes({
      path: '/profile',
      methods: [apigateway.HttpMethod.POST],
      integration: new apiIntegrations.HttpLambdaIntegration(
        'CreateProfileIntegration',
        createProfileLambda
      ),
    });

    const welcomeLambda = new NodejsFunction(this, 'WelcomeLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, '../src/lambda/handler.js'),
      handler: 'welcomeRoute',
      functionName: `${this.stackName}-welcome-lambda`,
      environment: {
        USERNAME: 'Liam Jackson',
      },
    });

    httpApi.addRoutes({
      path: '/welcome',
      methods: [apigateway.HttpMethod.GET],
      integration: new apiIntegrations.HttpLambdaIntegration(
        'WelcomeIntegration',
        welcomeLambda
      ),
    });

    const loginLambda = new NodejsFunction(this, 'LoginLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: path.join(__dirname, '../src/lambda/handler.js'),
      handler: 'loginRoute',
      functionName: `${this.stackName}-login-route-lambda`,
    });

    loginLambda.addEnvironment('SECRET_ID', this.secretsStack.secret.secretName);

    loginLambda.addToRolePolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'secretsmanager:GetSecretValue',
          'secretsmanager:DescribeSecret',
        ],
        resources: [this.secretsStack.secret.secretArn],
      })
    );

    httpApi.addRoutes({
      path: '/login',
      methods: [apigateway.HttpMethod.POST],
      integration: new apiIntegrations.HttpLambdaIntegration(
        'LoginIntegration',
        loginLambda
      ),
    });
  }
}

module.exports = { LambdaGatewayStack };