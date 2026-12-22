# Practice Terraform for scanning only (Lessons 11.5 and 12.4): never run apply on it.
# PLANTED (Lesson 11.5): SSH open to the internet. PLANTED (Lesson 12.4): a public, unversioned bucket
resource "aws_s3_bucket" "attachments" {
  bucket = "helpdesk-lab-attachments-example"
}

resource "aws_s3_bucket_public_access_block" "attachments" {
  bucket                  = aws_s3_bucket.attachments.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_security_group" "helpdesk" {
  name        = "helpdesk"
  description = "helpdesk-lab"

  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
