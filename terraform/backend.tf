terraform {
  backend "s3" {
    bucket       = "mediops360-terraform-state-irfan007-bucket"
    key          = "mediops360/dev/terraform.tfstate"
    region       = "ap-south-1"
    use_lockfile = true
    encrypt      = true
  }
}