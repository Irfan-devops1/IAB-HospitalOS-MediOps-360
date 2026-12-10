variable "aws_region" {
  description = "varaiable for AWS Region"
  type        = string
  default     = "ap-south-1"
}

variable "terraform_state_bucket" {
  description = "S3 bucket name for terraform remote state"
  type        = string

}

variable "project_name" {
  description = "MediOps 360 project name"
  type        = string
}
variable "environment" {
  description = "Deployment Environment"
  type        = string

}
variable "ami_id" {
  description = "ami for ec2 instance"
  type        = string

}

variable "instance_type" {
  description = "EC2 instance type for MediOps 360"
  type        = string
  default     = "m7i-flex.large"

}
variable "key_name" {
  description = "EC2 SSH key pair name"
  type        = string
  default     = "mediops360-dev-key"

}

variable "allowed_ssh_cidr" {
  description = "public IP address in CIDR notation for SSH access"
  type        = string

}
variable "vpc_cidr" {
  description = "CIDR block for MediOps 360 VPC"
  type        = string

}

variable "public_subnet_cidr" {
  description = "CIDR block for MediOps 360 public subnet"
  type        = string

}

variable "availability_zone" {
  description = "Availability Zone for the public subnet"
  type        = string
}
variable "internet_cidr" {
  description = "CIDR block for internet traffic"
  type        = string
}

variable "eks_subnet_cidr" {
  description = "CIDR block for the additional EKS subnet"
  type        = string
}

variable "eks_subnet_az2" {
  description = "Availability Zone for the additional EKS subnet"
  type        = string
}