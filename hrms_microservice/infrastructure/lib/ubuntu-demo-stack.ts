import { readFileSync } from 'node:fs';
import * as cdk from 'aws-cdk-lib';
import { Duration, RemovalPolicy } from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as rds from 'aws-cdk-lib/aws-rds';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

export interface HrmsUbuntuDemoStackProps extends cdk.StackProps {
  suffix: string;
}

export class HrmsUbuntuDemoStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: HrmsUbuntuDemoStackProps) {
    super(scope, id, props);

    const region = 'ap-southeast-2';
    const artifactBucketName = `hrms-demo-artifacts-${this.account}-${props.suffix}`;
    const artifactObjectKey = 'hrms-demo-artifact.zip';
    const artifactBucket = s3.Bucket.fromBucketName(this, 'ArtifactBucket', artifactBucketName);

    const vpc = new ec2.Vpc(this, 'Vpc', {
      maxAzs: 2,
      natGateways: 0,
      subnetConfiguration: [
        { name: 'public', subnetType: ec2.SubnetType.PUBLIC, cidrMask: 24 },
        { name: 'database', subnetType: ec2.SubnetType.PRIVATE_ISOLATED, cidrMask: 24 },
      ],
    });

    const instanceSg = new ec2.SecurityGroup(this, 'UbuntuSecurityGroup', {
      vpc,
      description: 'Temporary synthetic-data HRMS demo: public HTTP access for the requested IP URL',
      allowAllOutbound: true,
    });
    instanceSg.addIngressRule(
      ec2.Peer.anyIpv4(),
      ec2.Port.tcp(80),
      'CloudFront origin traffic',
    );

    const databaseSg = new ec2.SecurityGroup(this, 'DatabaseSecurityGroup', {
      vpc,
      description: 'MySQL is reachable only from the Ubuntu demo instance',
      allowAllOutbound: false,
    });
    databaseSg.addIngressRule(instanceSg, ec2.Port.tcp(3306));

    const database = new rds.DatabaseInstance(this, 'Database', {
      engine: rds.DatabaseInstanceEngine.mysql({
        version: rds.MysqlEngineVersion.of('8.4.11', '8.4'),
      }),
      instanceType: ec2.InstanceType.of(ec2.InstanceClass.T4G, ec2.InstanceSize.MICRO),
      vpc,
      vpcSubnets: { subnetType: ec2.SubnetType.PRIVATE_ISOLATED },
      securityGroups: [databaseSg],
      databaseName: 'abeshclhrms',
      credentials: rds.Credentials.fromGeneratedSecret('hrms_demo_admin'),
      allocatedStorage: 20,
      maxAllocatedStorage: 20,
      storageEncrypted: true,
      multiAz: false,
      publiclyAccessible: false,
      backupRetention: Duration.days(1),
      deletionProtection: true,
      removalPolicy: RemovalPolicy.RETAIN,
    });

    const instanceRole = new iam.Role(this, 'UbuntuInstanceRole', {
      assumedBy: new iam.ServicePrincipal('ec2.amazonaws.com'),
      description: 'HRMS demo host: read its release archive and generated database secret',
    });
    instanceRole.addManagedPolicy(
      iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonSSMManagedInstanceCore'),
    );
    instanceRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ['s3:GetObject'],
        resources: [artifactBucket.arnForObjects(artifactObjectKey)],
      }),
    );
    database.secret!.grantRead(instanceRole);

    const instance = new ec2.Instance(this, 'UbuntuHost', {
      vpc,
      vpcSubnets: { subnetType: ec2.SubnetType.PUBLIC },
      securityGroup: instanceSg,
      instanceType: ec2.InstanceType.of(ec2.InstanceClass.T4G, ec2.InstanceSize.SMALL),
      machineImage: ec2.MachineImage.lookup({
        name: 'ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-arm64-server-*',
        owners: ['099720109477'],
      }),
      role: instanceRole,
      requireImdsv2: true,
      blockDevices: [
        {
          deviceName: '/dev/sda1',
          volume: ec2.BlockDeviceVolume.ebs(30, {
            encrypted: true,
            volumeType: ec2.EbsDeviceVolumeType.GP3,
            deleteOnTermination: true,
          }),
        },
      ],
    });

    const databaseUrl = (schema: string) =>
      `jdbc:mysql://${database.instanceEndpoint.hostname}:3306/${schema}?createDatabaseIfNotExist=true&sslMode=REQUIRED&serverTimezone=UTC`;
    const bootstrap = readFileSync(new URL('../bootstrap/ubuntu.sh', import.meta.url), 'utf8')
      .replaceAll('__REGION__', region)
      .replaceAll('__ARTIFACT_BUCKET__', artifactBucketName)
      .replaceAll('__ARTIFACT_KEY__', artifactObjectKey)
      .replaceAll('__DATABASE_SECRET_ARN__', database.secret!.secretArn)
      .replaceAll('__ATTENDANCE_DATABASE_URL__', databaseUrl('abeshclhrms'))
      .replaceAll('__PAYROLL_DATABASE_URL__', databaseUrl('hrms_payroll'));
    instance.addUserData(...bootstrap.trim().split(/\r?\n/));

    new cdk.CfnOutput(this, 'PublicIp', { value: instance.instancePublicIp });
    new cdk.CfnOutput(this, 'InstanceId', { value: instance.instanceId });
    new cdk.CfnOutput(this, 'ArtifactBucketName', { value: artifactBucketName });
    new cdk.CfnOutput(this, 'DatabaseSecretArn', { value: database.secret!.secretArn });
  }
}
