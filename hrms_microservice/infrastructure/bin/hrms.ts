#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { HrmsArtifactsStack } from '../lib/artifacts-stack.js';
import { HrmsUbuntuDemoStack } from '../lib/ubuntu-demo-stack.js';

const app = new cdk.App();
const region = 'ap-southeast-2';
const env = { account: process.env.CDK_DEFAULT_ACCOUNT, region };
const suffix = app.node.tryGetContext('suffix') ?? 'demo';
const synthesizer = new cdk.BootstraplessSynthesizer();

new HrmsArtifactsStack(app, 'HrmsDemoArtifacts', { env, suffix, synthesizer });
new HrmsUbuntuDemoStack(app, 'HrmsUbuntuDemoRetry2', { env, suffix, synthesizer });
