
# Allow Jenkins EC2 to communicate with the private EKS API endpoint.
resource "aws_vpc_security_group_ingress_rule" "jenkins_to_eks_api" {
  security_group_id            = "sg-042bf809b0fe60d9d"
  referenced_security_group_id = "sg-0e0fc2db1aa70742e"

  ip_protocol = "tcp"
  from_port   = 443
  to_port     = 443

  description = "Allow Jenkins EC2 to access EKS Kubernetes API"
}
