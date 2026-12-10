# Expose the EKS cluster name to the root Terraform configuration.
output "cluster_name" {
  description = "Name of the MediOps 360 EKS cluster"
  value       = aws_eks_cluster.mediops360.name
}