
# Allow the EC2 service to assume this IAM role.
resource "aws_iam_role" "mediops360_ec2_role" {
  name = "${var.project_name}-EC2-EKS-Role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = {
        Service = "ec2.amazonaws.com"
      }
      Action = "sts:AssumeRole"
    }]
  })

  tags = {
    Name        = "${var.project_name}-EC2-EKS-Role"
    Project     = var.project_name
    Environment = var.environment
  }
}

# Allow the EC2 server to retrieve EKS cluster connection details.
resource "aws_iam_role_policy" "ec2_eks_describe" {
  name = "${var.project_name}-EKS-DescribeCluster"
  role = aws_iam_role.mediops360_ec2_role.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["eks:DescribeCluster"]
      Resource = "*"
    }]
  })
}

# Create an instance profile to attach the IAM role to EC2.
resource "aws_iam_instance_profile" "mediops360_ec2_profile" {
  name = "${var.project_name}-EC2-EKS-Profile"
  role = aws_iam_role.mediops360_ec2_role.name
}

# Register the Jenkins EC2 IAM role with the EKS cluster.
resource "aws_eks_access_entry" "jenkins_ec2" {
  cluster_name  = module.eks.cluster_name
  principal_arn = aws_iam_role.mediops360_ec2_role.arn
  type          = "STANDARD"
}

# Grant Jenkins administrator access to the EKS cluster.
resource "aws_eks_access_policy_association" "jenkins_admin" {
  cluster_name  = module.eks.cluster_name
  principal_arn = aws_iam_role.mediops360_ec2_role.arn
  policy_arn    = "arn:aws:eks::aws:cluster-access-policy/AmazonEKSClusterAdminPolicy"

  access_scope {
    type = "cluster"
  }
}
