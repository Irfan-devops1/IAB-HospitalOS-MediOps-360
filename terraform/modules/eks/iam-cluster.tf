
data "aws_iam_policy_document" "eks_cluster_assume_role" {
  statement {
    effect = "Allow" # Allow the trusted service to assume this role.

    principals {
      type        = "Service"             # The trusted principal is an AWS service.
      identifiers = ["eks.amazonaws.com"] # Amazon EKS service principal.
    }

    actions = ["sts:AssumeRole"] # Allow EKS to assume this IAM role.
  }
}

# Create an IAM role that Amazon EKS will use to manage the cluster.
resource "aws_iam_role" "eks_cluster" {
  name = "${var.project_name}-eks-cluster-role"

  # Attach the trust policy that allows the EKS service to assume this role.
  assume_role_policy = data.aws_iam_policy_document.eks_cluster_assume_role.json

  tags = {
    Name        = "${var.project_name}-EKS-Cluster-Role"
    Project     = var.project_name
    Environment = var.environment
  }
}


# Attach the AWS-managed policy required by the EKS cluster.
resource "aws_iam_role_policy_attachment" "eks_cluster_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSClusterPolicy" # Grants EKS cluster management permissions.
  role       = aws_iam_role.eks_cluster.name                    # References the EKS cluster IAM role.
}
