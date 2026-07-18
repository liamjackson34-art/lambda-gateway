const cdk = require('aws-cdk-lib/core');
const { Construct } = require('constructs');
const secretsmanager = require('aws-cdk-lib/aws-secretsmanager');

class SecretsStack extends cdk.Stack {
  constructor(scope, id, props) {
    super(scope, id, props);

    this.secret = new secretsmanager.Secret(this, 'MyAppSecret', {
      secretName: 'MyAppSecret',
      secretObjectValue: {},
      description: 'A simple secret for the application',
    });

    this.secret.applyRemovalPolicy(cdk.RemovalPolicy.DESTROY);

    new cdk.CfnOutput(this, 'SecretArn', {
      value: this.secret.secretArn,
      description: 'ARN of the secret',
    });
  }
}

module.exports = { SecretsStack };