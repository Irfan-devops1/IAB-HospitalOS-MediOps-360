
# Generate the trust policy for the EKS worker node IAM role.
data "aws_iam_policy_document" "eks_node_assume_role" {
  statement {
    effect = "Allow" # Allow the trusted AWS service to assume this role.

    principals {
      type        = "Service"             # The trusted principal is an AWS service.
      identifiers = ["ec2.amazonaws.com"] # EC2 instances will assume this role.
    }

    actions = ["sts:AssumeRole"] # Allow EC2 to assume the IAM role.
  }
}

# Create an IAM role for EC2 instances running EKS worker nodes.
resource "aws_iam_role" "eks_node" {
  name               = "${var.project_name}-eks-node-role"                    # Unique IAM role name.
  assume_role_policy = data.aws_iam_policy_document.eks_node_assume_role.json # EC2 trust policy.

  tags = {
    Name        = "${var.project_name}-EKS-Node-Role" # Resource identification.
    Project     = var.project_name                    # Project ownership.
    Environment = var.environment                     # Deployment environment.
  }
}

# Attach the AWS-managed policy required by EKS worker nodes.
resource "aws_iam_role_policy_attachment" "eks_worker_node_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSWorkerNodePolicy" # Allows nodes to communicate with EKS and describe EC2 resources.
  role       = aws_iam_role.eks_node.name                          # Attach policy to the worker-node IAM role.
}
# Allow worker nodes to pull container images from Amazon ECR.
resource "aws_iam_role_policy_attachment" "eks_ecr_pull_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryPullOnly" # Read-only ECR image access.
  role       = aws_iam_role.eks_node.name                                   # Attach to the worker-node IAM role.
}

# Allow the Amazon VPC CNI plugin to manage pod networking.
resource "aws_iam_role_policy_attachment" "eks_cni_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKS_CNI_Policy" # Grants permissions for VPC CNI networking.
  role       = aws_iam_role.eks_node.name                     # Attach to the worker-node IAM role.
}
