-- Early-access details collected on the user-web Early Access page and
-- reviewed by admins on the Early Access Users page.
ALTER TABLE "User" ADD COLUMN "earlyAccessPhone" TEXT;
ALTER TABLE "User" ADD COLUMN "earlyAccessLocation" TEXT;
ALTER TABLE "User" ADD COLUMN "earlyAccessOrganization" TEXT;
ALTER TABLE "User" ADD COLUMN "earlyAccessFocus" TEXT;
ALTER TABLE "User" ADD COLUMN "earlyAccessGoal" TEXT;
ALTER TABLE "User" ADD COLUMN "earlyAccessSubmittedAt" TIMESTAMP(3);
