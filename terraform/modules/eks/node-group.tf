
# Create an EKS managed node group.
resource "aws_eks_node_group" "mediops360_nodes" {
  cluster_name    = aws_eks_cluster.mediops360.name # Attach nodes to our EKS cluster.
  node_group_name = "mediops360-node-group"         # Managed node group name.
  node_role_arn   = aws_iam_role.eks_node.arn       # IAM role for worker nodes.

  subnet_ids = [
    var.existing_public_subnet_id # Place both worker nodes in ap-south-1a.
  ]

  instance_types = ["m7i-flex.large"] # EC2 instance type.
  capacity_type  = "ON_DEMAND"        # Use On-Demand capacity.

  scaling_config {
    desired_size = 2 # Initially launch two worker nodes.
    min_size     = 1 # Minimum number of nodes.
    max_size     = 2 # Maximum number of nodes.
  }

  update_config {
    max_unavailable = 1 # Allow one node to be unavailable during updates.
  }

  disk_size = 30 # Worker node root volume in GiB.

  tags = {
    Name        = "MediOps-360-EKS-Worker"
    Project     = var.project_name
    Environment = var.environment
  }

  # Wait for the worker-node IAM policies before creating nodes.
  depends_on = [
    aws_iam_role_policy_attachment.eks_worker_node_policy,
    aws_iam_role_policy_attachment.eks_cni_policy,
    aws_iam_role_policy_attachment.eks_ecr_pull_policy
  ]
}
