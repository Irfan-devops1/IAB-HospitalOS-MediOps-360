resource "aws_subnet" "eks_subnet_az2" {
  vpc_id                  = var.vpc_id
  cidr_block              = var.eks_subnet_cidr
  availability_zone       = var.eks_subnet_az2
  map_public_ip_on_launch = false

  tags = {
    Name        = "${var.project_name}-EKS-subnet-AZ2"
    Project     = var.project_name
    Environment = var.environment
  }
}