
# VPC
resource "aws_vpc" "myvpc" {
  cidr_block           = var.vpc_cidr
  enable_dns_support   = true
  enable_dns_hostnames = true
  tags = {
    Name = "MediOps-360-VPC"
  }

}

# SSH Key Pair
resource "aws_key_pair" "mediops360_key" {
  key_name   = var.key_name
  public_key = file("${path.module}/mediops360-dev-key.pub")

  tags = {
    Name        = "MediOps-360-Key"
    Project     = var.project_name
    Environment = var.environment
  }
}


# Security Group

resource "aws_security_group" "mediops360-sg" {
  name        = "mediops360-security-group"
  description = "Security group for MediOps 360 EC2"
  vpc_id      = aws_vpc.myvpc.id

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.allowed_ssh_cidr]

  }

  ingress {
    description = "Jenkins Web UI"
    from_port   = 8080
    to_port     = 8080
    protocol    = "tcp"
    cidr_blocks = [var.allowed_ssh_cidr]
  }

  ingress {
    description = "SonarQube Web UI"
    from_port   = 9000
    to_port     = 9000
    protocol    = "tcp"
    cidr_blocks = [var.allowed_ssh_cidr]
  }
  ingress {
    description = "Mediops360 frontend"
    from_port   = 8081
    to_port     = 8081
    protocol    = "tcp"
    cidr_blocks = [var.allowed_ssh_cidr]
  }

  ingress {
    description = "Argocd"
    from_port   = 8082
    to_port     = 8082
    protocol    = "tcp"
    cidr_blocks = [var.allowed_ssh_cidr]
  }



  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = [var.internet_cidr]
  }

  tags = {
    Name        = "MediOps-360-SG"
    project     = var.project_name
    Environment = var.environment

  }
}

# Public Subnet

resource "aws_subnet" "public_subnet" {
  vpc_id                  = aws_vpc.myvpc.id
  cidr_block              = var.public_subnet_cidr
  availability_zone       = var.availability_zone
  map_public_ip_on_launch = true
  tags = {
    Name        = "MediOps-360-Public-Subnet"
    Project     = var.project_name
    Environment = var.environment
  }
}

# Internet Gateway

resource "aws_internet_gateway" "igw" {
  vpc_id = aws_vpc.myvpc.id

  tags = {
    Name        = "MediOps-360-IGW"
    Project     = var.project_name
    Environment = var.environment
  }


}

# Public Route Table

resource "aws_route_table" "public_rt" {
  vpc_id = aws_vpc.myvpc.id
  route {
    cidr_block = var.internet_cidr
    gateway_id = aws_internet_gateway.igw.id
  }

  tags = {
    Name        = "MediOps-360-Public-RT"
    Project     = var.project_name
    Environment = var.environment
  }

}

# Route Table Association

resource "aws_route_table_association" "publice_rta" {
  subnet_id      = aws_subnet.public_subnet.id
  route_table_id = aws_route_table.public_rt.id

}

# EC2 Instance

resource "aws_instance" "myec2" {
  ami                    = var.ami_id
  instance_type          = var.instance_type
  key_name               = aws_key_pair.mediops360_key.key_name
  subnet_id              = aws_subnet.public_subnet.id
  vpc_security_group_ids = [aws_security_group.mediops360-sg.id]
  iam_instance_profile   = aws_iam_instance_profile.mediops360_ec2_profile.name
  user_data              = file("${path.module}/user-data.sh")

  root_block_device {
    volume_size = 40
    volume_type = "gp3"
  }
  tags = {
    Name        = "MediOps-360-Server"
    Project     = var.project_name
    Environment = var.environment

  }
}
