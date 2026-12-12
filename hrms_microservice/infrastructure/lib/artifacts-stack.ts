import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

export interface HrmsArtifactsStackProps extends cdk.StackProps {
  suffix: string;
}

export class HrmsArtifactsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: HrmsArtifactsStackProps) {
    super(scope, id, props);

    const bucket = new s3.Bucket(this, 'ReleaseArtifacts', {
      bucketName: `hrms-demo-artifacts-${this.account}-${props.suffix}`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });
    new cdk.CfnOutput(this, 'ArtifactBucketName', { value: bucket.bucketName });
  }
}
