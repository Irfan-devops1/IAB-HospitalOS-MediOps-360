variable "vpc_id" {
  description = "Existing MediOps 360 VPC ID"
  type        = string

}

variable "project_name" {
  description = "project name"
  type        = string

}

variable "environment" {
  description = "Deployment Environment"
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

variable "existing_public_subnet_id" {
  description = "Existing public subnet ID for EKS cluster and worker nodes"
  type        = string
}

variable "cluster_endpoint_public_access_cidrs" {
  description = "Allowed CIDR ranges for public EKS API access"
  type        = list(string)
}