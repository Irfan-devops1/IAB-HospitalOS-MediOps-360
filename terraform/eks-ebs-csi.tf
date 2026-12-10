
data "aws_eks_cluster" "mediops360" {
  name = module.eks.cluster_name
}

resource "aws_iam_openid_connect_provider" "mediops360" {
  url = data.aws_eks_cluster.mediops360.identity[0].oidc[0].issuer

  client_id_list = ["sts.amazonaws.com"]

  tags = {
    Name        = "${var.project_name}-EKS-OIDC"
    Project     = var.project_name
    Environment = var.environment
  }
}

locals {
  eks_oidc_issuer = trimprefix(
    data.aws_eks_cluster.mediops360.identity[0].oidc[0].issuer,
    "https://"
  )
}

resource "aws_iam_role" "ebs_csi" {
  name = "${var.project_name}-EBS-CSI-Role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"

      Principal = {
        Federated = aws_iam_openid_connect_provider.mediops360.arn
      }

      Action = "sts:AssumeRoleWithWebIdentity"

      Condition = {
        StringEquals = {
          "${local.eks_oidc_issuer}:aud" = "sts.amazonaws.com"
          "${local.eks_oidc_issuer}:sub" = "system:serviceaccount:kube-system:ebs-csi-controller-sa"
        }
      }
    }]
  })

  tags = {
    Name        = "${var.project_name}-EBS-CSI-Role"
    Project     = var.project_name
    Environment = var.environment
  }
}

resource "aws_iam_role_policy_attachment" "ebs_csi" {
  role       = aws_iam_role.ebs_csi.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEBSCSIDriverPolicyV2"
}

resource "aws_eks_addon" "ebs_csi" {
  cluster_name             = module.eks.cluster_name
  addon_name               = "aws-ebs-csi-driver"
  service_account_role_arn = aws_iam_role.ebs_csi.arn

  depends_on = [
    aws_iam_role_policy_attachment.ebs_csi
  ]
}
