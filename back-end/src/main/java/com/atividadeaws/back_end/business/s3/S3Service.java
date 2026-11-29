package com.atividadeaws.back_end.business.s3;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

import java.io.IOException;
import java.time.Duration;

@Service
public class S3Service {

    private final AssumedRoleS3Service assumedRoleS3Service;
    private final String bucketName;

    public S3Service(AssumedRoleS3Service assumedRoleS3Service,
                     @Value("${aws.s3.bucket-name}") String bucketName) {
        this.assumedRoleS3Service = assumedRoleS3Service;
        this.bucketName = bucketName;
    }

    public void uploadFile(String key, MultipartFile file, String userRole) throws IOException {
        S3Client s3Client = assumedRoleS3Service.getS3ClientForRole(userRole);
        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(bucketName).key(key).contentType(file.getContentType()).build();
        s3Client.putObject(putObjectRequest,
                RequestBody.fromInputStream(file.getInputStream(), file.getSize()));
    }

    public String generatePresignedDownloadUrl(String key, String userRole) {
        S3Presigner s3Presigner = assumedRoleS3Service.getS3PresignerForRole(userRole);
        GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                .bucket(bucketName).key(key).build();
        GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
                .signatureDuration(Duration.ofMinutes(10))
                .getObjectRequest(getObjectRequest)
                .build();
        return s3Presigner.presignGetObject(presignRequest).url().toString();
    }
}