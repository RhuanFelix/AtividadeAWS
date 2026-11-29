package com.atividadeaws.back_end.business.s3;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.auth.credentials.AwsSessionCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.sts.StsClient;
import software.amazon.awssdk.services.sts.model.AssumeRoleRequest;
import software.amazon.awssdk.services.sts.model.AssumeRoleResponse;
import software.amazon.awssdk.services.sts.model.Credentials;

@Service
public class AssumedRoleS3Service {

    private final StsClient stsClient;
    private final String adminRoleArn;
    private final String readOnlyRoleArn;
    private final Region region;

    public AssumedRoleS3Service(@Value("${aws.region}") String region,
                                @Value("${aws.sts.admin-role-arn}") String adminRoleArn,
                                @Value("${aws.sts.readonly-role-arn}") String readOnlyRoleArn) {
        this.region = Region.of(region);
        this.adminRoleArn = adminRoleArn;
        this.readOnlyRoleArn = readOnlyRoleArn;
        // O StsClient usará a credencial padrão da instância (a Role da EC2)
        this.stsClient = StsClient.builder().region(this.region).build();
    }

    // Retorna um S3Client com permissões de ADMIN ou somente leitura, baseado na role do usuário
    public S3Client getS3ClientForRole(String userRole) {
        String roleArn = "ADMIN".equalsIgnoreCase(userRole) ? adminRoleArn : readOnlyRoleArn;
        return buildS3Client(roleArn);
    }

    // Retorna um S3Presigner com as permissões correspondentes à role do usuário
    public S3Presigner getS3PresignerForRole(String userRole) {
        String roleArn = "ADMIN".equalsIgnoreCase(userRole) ? adminRoleArn : readOnlyRoleArn;
        return buildS3Presigner(roleArn);
    }

    private S3Client buildS3Client(String roleArn) {
        Credentials credentials = assumeRole(roleArn);
        AwsSessionCredentials sessionCredentials = AwsSessionCredentials.create(
                credentials.accessKeyId(),
                credentials.secretAccessKey(),
                credentials.sessionToken() // O token de sessão é obrigatório
        );
        return S3Client.builder()
                .region(region)
                .credentialsProvider(StaticCredentialsProvider.create(sessionCredentials))
                .build();
    }

    private S3Presigner buildS3Presigner(String roleArn) {
        Credentials credentials = assumeRole(roleArn);
        AwsSessionCredentials sessionCredentials = AwsSessionCredentials.create(
                credentials.accessKeyId(),
                credentials.secretAccessKey(),
                credentials.sessionToken()
        );
        return S3Presigner.builder()
                .region(region)
                .credentialsProvider(StaticCredentialsProvider.create(sessionCredentials))
                .build();
    }

    private Credentials assumeRole(String roleArn) {
        AssumeRoleRequest roleRequest = AssumeRoleRequest.builder()
                .roleArn(roleArn)
                .roleSessionName("spring-boot-sts-session")
                .build();
        AssumeRoleResponse response = stsClient.assumeRole(roleRequest);
        return response.credentials();
    }
}