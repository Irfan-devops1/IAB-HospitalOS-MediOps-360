
# Create the Amazon EKS Kubernetes control plane.
resource "aws_eks_cluster" "mediops360" {
  name     = "${var.project_name}-eks"    # Name of the EKS cluster.
  role_arn = aws_iam_role.eks_cluster.arn # IAM role assumed by EKS.

  # Configure how users authenticate to the Kubernetes API.
  access_config {
    authentication_mode                         = "API" # Use EKS API-based authentication.
    bootstrap_cluster_creator_admin_permissions = true  # Grant cluster-admin access to the creator.
  }

  version = "1.37" # Kubernetes version for the EKS cluster.

  # Configure networking for the EKS control plane.
  vpc_config {
    subnet_ids = [
      var.existing_public_subnet_id, # Existing subnet in ap-south-1a.
      aws_subnet.eks_subnet_az2.id   # Additional subnet in ap-south-1b.
    ]

    endpoint_private_access = true # Allow API access from inside the VPC.
    endpoint_public_access  = true # Allow API access through the public endpoint.

    public_access_cidrs = var.cluster_endpoint_public_access_cidrs # Restrict public API access to trusted IP ranges.
  }

  # Ensure the cluster IAM policy is attached before creating EKS.
  depends_on = [
    aws_iam_role_policy_attachment.eks_cluster_policy
  ]
}
