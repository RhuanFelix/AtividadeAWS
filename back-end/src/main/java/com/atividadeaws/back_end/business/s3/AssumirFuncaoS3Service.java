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
public class AssumirFuncaoS3Service {

    private final StsClient stsClient;
    private final String funcaoAdminArn;
    private final String funcaoLeituraArn;
    private final Region regiao;

    public AssumirFuncaoS3Service(@Value("${aws.region}") String regiao,
                                  @Value("${aws.sts.admin-role-arn}") String funcaoAdminArn,
                                  @Value("${aws.sts.readonly-role-arn}") String funcaoLeituraArn) {
        this.regiao = Region.of(regiao);
        this.funcaoAdminArn = funcaoAdminArn;
        this.funcaoLeituraArn = funcaoLeituraArn;
        // O StsClient usará a credencial padrão da instância (a Role da EC2)
        this.stsClient = StsClient.builder().region(this.regiao).build();
    }

    // Retorna um S3Client com permissões de ADMIN ou somente leitura, baseado na role do usuário
    public S3Client obterClienteS3ParaFuncao(String funcaoUsuario) {
        String funcaoArn = "ADMIN".equalsIgnoreCase(funcaoUsuario) ? funcaoAdminArn : funcaoLeituraArn;
        return criarClienteS3(funcaoArn);
    }

    // Retorna um S3Presigner com as permissões correspondentes à role do usuário
    public S3Presigner obterS3PresignerParaFuncao(String funcaoUsuario) {
        String funcaoArn = "ADMIN".equalsIgnoreCase(funcaoUsuario) ? funcaoAdminArn : funcaoLeituraArn;
        return criarS3Presigner(funcaoArn);
    }

    private S3Client criarClienteS3(String funcaoArn) {
        Credentials credenciais = assumirFuncao(funcaoArn);
        AwsSessionCredentials sessionCredentials = AwsSessionCredentials.create(
                credenciais.accessKeyId(),
                credenciais.secretAccessKey(),
                credenciais.sessionToken() // O token de sessão é obrigatório
        );
        return S3Client.builder()
                .region(regiao)
                .credentialsProvider(StaticCredentialsProvider.create(sessionCredentials))
                .build();
    }

    private S3Presigner criarS3Presigner(String funcaoArn) {
        Credentials credenciais = assumirFuncao(funcaoArn);
        AwsSessionCredentials sessionCredentials = AwsSessionCredentials.create(
                credenciais.accessKeyId(),
                credenciais.secretAccessKey(),
                credenciais.sessionToken()
        );
        return S3Presigner.builder()
                .region(regiao)
                .credentialsProvider(StaticCredentialsProvider.create(sessionCredentials))
                .build();
    }

    private Credentials assumirFuncao(String funcaoArn) {
        AssumeRoleRequest roleRequest = AssumeRoleRequest.builder()
                .roleArn(funcaoArn)
                .roleSessionName("spring-boot-sts-session")
                .build();
        AssumeRoleResponse response = stsClient.assumeRole(roleRequest);
        return response.credentials();
    }
}