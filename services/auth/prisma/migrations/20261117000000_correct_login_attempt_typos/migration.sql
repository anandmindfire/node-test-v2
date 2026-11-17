ALTER TYPE "LoginAttemt" RENAME TO "LoginAttempt";

ALTER TYPE "LoginAttempt" RENAME VALUE 'FAILD' TO 'FAILED';

ALTER TYPE "veryficationStatus" RENAME TO "VerificationStatus";
ALTER TYPE "veryficationCodeType" RENAME TO "VerificationCodeType";
ALTER TYPE "VerificationCodeType" RENAME VALUE 'AccOUNT_ACTIVATION' TO 'ACCOUNT_ACTIVATION';
ALTER TYPE "VerificationCodeType" RENAME VALUE 'TWO_FACT_ENABLE' TO 'TWO_FACTOR_ENABLE';
ALTER TYPE "VerificationCodeType" RENAME VALUE 'TWO_FACT_DISABLE' TO 'TWO_FACTOR_DISABLE';

ALTER TABLE "User" RENAME COLUMN "veryfied" TO "verified";
ALTER TABLE "VeryficationCode" RENAME TO "VerificationCode";
ALTER TABLE "VerificationCode" RENAME COLUMN "isseAt" TO "issuedAt";
ALTER TABLE "VerificationCode" RENAME COLUMN "veryfiedAt" TO "verifiedAt";
ALTER TABLE "VerificationCode" RENAME CONSTRAINT "VeryficationCode_pkey" TO "VerificationCode_pkey";
ALTER TABLE "VerificationCode" RENAME CONSTRAINT "VeryficationCode_userId_fkey" TO "VerificationCode_userId_fkey";
