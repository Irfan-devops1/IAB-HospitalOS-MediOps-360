module "eks" {
  source                               = "./modules/eks"
  vpc_id                               = aws_vpc.myvpc.id
  project_name                         = var.project_name
  environment                          = var.environment
  eks_subnet_cidr                      = var.eks_subnet_cidr
  eks_subnet_az2                       = var.eks_subnet_az2
  existing_public_subnet_id            = aws_subnet.public_subnet.id
  cluster_endpoint_public_access_cidrs = [var.allowed_ssh_cidr]
}
