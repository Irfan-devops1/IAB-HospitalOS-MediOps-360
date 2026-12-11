# IAB HospitalOS — MediOps-360
### End-to-End DevSecOps | AWS | Terraform | Jenkins | Docker | Kubernetes | Amazon EKS | Argo CD

**Project Developed and Deployed by Irfan Ahmad — DevOps Engineer**

[![GitHub](https://img.shields.io/badge/GitHub-Irfan--devops1-black?logo=github)](https://github.com/Irfan-devops1)
[![AWS](https://img.shields.io/badge/AWS-Cloud-orange?logo=amazonaws)](https://aws.amazon.com/)
[![Terraform](https://img.shields.io/badge/Terraform-IaC-844FBA?logo=terraform)](https://www.terraform.io/)
[![Jenkins](https://img.shields.io/badge/Jenkins-CI%2FCD-D24939?logo=jenkins)](https://www.jenkins.io/)
[![Docker](https://img.shields.io/badge/Docker-Containerization-2496ED?logo=docker)](https://www.docker.com/)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-Orchestration-326CE5?logo=kubernetes)](https://kubernetes.io/)
[![Argo CD](https://img.shields.io/badge/Argo%20CD-GitOps-EF7B4D?logo=argo)](https://argo-cd.readthedocs.io/)

---

## Project Overview

MediOps-360 is a hospital management application deployed through an end-to-end DevSecOps workflow on Amazon Web Services.

The project demonstrates how application development, infrastructure provisioning, security scanning, containerization, Kubernetes deployment, and GitOps-based continuous delivery can be integrated into a practical cloud-native deployment.

The application uses a React frontend, Node.js/Express backend, and PostgreSQL database. Jenkins automates application validation, security analysis, Docker image creation, and image publishing. Terraform provisions AWS infrastructure, Amazon EKS runs the containerized application, and Argo CD continuously monitors and reconciles Kubernetes resources against the desired configuration stored in Git.

**Note:** The AWS infrastructure used for the demonstration has been decommissioned after project completion. Screenshots in this repository are historical project evidence, not a representation of currently running AWS resources.

## Project Architecture

![MediOps-360 DevSecOps Architecture](screenshots/01-MediOps-360-DevSecOps-Architecture.png)

## Application Preview

![MediOps-360 Application](screenshots/02-mediops360-application.png)

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Nginx |
| Backend | Node.js, Express.js |
| Database | PostgreSQL 16 |
| Source Control | Git, GitHub |
| Infrastructure as Code | Terraform |
| Cloud Platform | AWS |
| CI/CD | Jenkins |
| Code Quality | SonarQube |
| Security Scanning | Trivy |
| Containerization | Docker |
| Container Registry | Docker Hub |
| Container Orchestration | Kubernetes, Amazon EKS |
| GitOps | Argo CD |
| Networking | AWS VPC, Subnets, Internet Gateway, Security Groups |
| Storage | Amazon S3 Terraform Backend, EBS CSI, Persistent Volumes |

## Application Features

- Hospital dashboard and overview
- Patient management
- Appointment management
- Bed management
- Emergency management
- Department management
- Staff and task management
- Reports and analytics
- PostgreSQL-backed application data

## Repository Structure

```text
IAB-HospitalOS-MediOps-360/
│
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── ...
│
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── ...
│
├── database/
│   ├── migrations/
│   └── ...
│
├── terraform/
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   ├── terraform.tfvars
│   └── modules/
│       └── eks/
│
├── kubernetes/
│   ├── namespace.yaml
│   ├── storageclass.yaml
│   ├── postgres-configmap.yaml
│   ├── postgres.yaml
│   ├── backend.yaml
│   ├── frontend.yaml
│   └── ...
│
├── argocd/
│   └── ...
│
├── docs/
│   └── screenshots/
│
├── compose.yaml
├── Jenkinsfile
├── .gitignore
└── README.md
```

*The structure above illustrates the main project directories. Refer to the repository for the complete file structure.*

---

# Installation and Deployment Guide

## 1. Prerequisites

Prepare the following tools and accounts before starting:

| Requirement | Purpose |
|---|---|
| AWS Account | Cloud infrastructure |
| AWS CLI | AWS resource management |
| Terraform | Infrastructure provisioning |
| Git | Source code management |
| GitHub Account | Source repository |
| Jenkins | CI/CD automation |
| Docker | Container builds |
| Docker Hub | Container image storage |
| SonarQube | Code quality analysis |
| Trivy | Security scanning |
| kubectl | Kubernetes management |
| Amazon EKS | Managed Kubernetes |
| Argo CD | GitOps deployment |

Use an AWS IAM identity or EC2 instance role with the permissions required by the Terraform configuration and EKS operations. Avoid hardcoding AWS access keys in project files.

## 2. Clone the Repository

```bash
git clone https://github.com/Irfan-devops1/IAB-HospitalOS-MediOps-360.git

cd IAB-HospitalOS-MediOps-360
```

## 3. Run the Application Locally with Docker Compose

Ensure Docker and Docker Compose are installed.

Check Docker:

```bash
docker --version
docker compose version
```

Build and start the application:

```bash
docker compose up -d --build
```

Check running containers:

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs -f
```

Stop the application:

```bash
docker compose down
```

If you want to remove the local database volume as well, review the volume before running:

```bash
docker compose down -v
```

## 4. Configure Jenkins CI/CD

Install Jenkins and configure the required tools and credentials.

### Required Jenkins tools

- NodeJS 22
- Docker
- SonarQube
- Trivy

### Configure Jenkins credentials

Configure the following credentials:

| Credential ID | Purpose |
|---|---|
| `github-mediops-read` | GitHub repository access |
| `dockerhub-mediops` | Docker Hub authentication |

Configure the SonarQube server in Jenkins using the configured server name:

```text
MediOps-SonarQube
```

### Configure the Jenkins pipeline

1. Create a Jenkins Pipeline job.
2. Connect the GitHub repository.
3. Configure the repository's Jenkinsfile.
4. Configure GitHub webhook integration if automatic builds are required.
5. Run the pipeline.

### Pipeline stages

```text
GitHub Checkout
      |
      v
Backend Validation
      |
      v
Frontend Lint and Build
      |
      v
SonarQube Analysis
      |
      v
Trivy Filesystem Scan
      |
      v
Docker Build
      |
      v
Trivy Image Scan
      |
      v
Docker Hub Push
```

The pipeline performs source validation, code quality analysis, filesystem security scanning, Docker image building, image vulnerability scanning, and image publishing.

### Jenkins pipeline evidence

![Jenkins Pipeline](screenshots/03-jenkins-pipeline.png)

## 5. SonarQube Code Quality Analysis

SonarQube is integrated into Jenkins to analyze application source code.

The analysis helps identify:

- Code quality issues
- Maintainability problems
- Bugs
- Code smells
- Security-related findings

![SonarQube Analysis](screenshots/04-sonarqube-analysis.png)

## 6. Trivy Security Scanning

Trivy is used to scan the application filesystem and Docker images.

The pipeline uses:

- Vulnerability scanning
- Misconfiguration scanning
- Secret scanning
- HIGH and CRITICAL severity filtering
- Unfixed vulnerability filtering

The filesystem scan excludes the Terraform directory using:

```bash
--skip-dirs terraform
```

Docker image scanning is performed before publishing images.

## 7. Docker Image Build and Docker Hub Push

The Jenkins pipeline builds and publishes two application images.

**Backend image:**

```text
irfanahmadbhat/mediops360-backend
```

**Frontend image:**

```text
irfanahmadbhat/mediops360-frontend
```

The pipeline tags images using the Jenkins build number and pushes them to Docker Hub.

![Docker Hub Images](screenshots/05-dockerhub-images.png)

## 8. Configure Terraform AWS Infrastructure

Move to the Terraform directory:

```bash
cd terraform
```

Configure AWS credentials using an appropriate IAM identity or EC2 instance profile.

Verify AWS access:

```bash
aws sts get-caller-identity
```

Review the Terraform variables and configuration files.

Configure the required values in your local `terraform.tfvars`. Do not commit credentials, private keys, or sensitive variable files.

### S3 Remote Backend

The project configures an S3 backend for Terraform state management.

| Configuration | Value |
|---|---|
| Backend | Amazon S3 |
| Bucket | `mediops360-terraform-state-irfan007-bucket` |
| State key | `mediops360/dev/terraform.tfstate` |
| Region | `ap-south-1` |
| Encryption | Enabled |
| State locking | S3 native lockfile |

The backend configuration uses:

```hcl
use_lockfile = true
```

### Terraform initialization

```bash
terraform init
```

This initializes the Terraform working directory, configures the backend, and installs the required providers.

![Terraform Init](screenshots/18-terraform-init.png)

### Validate Terraform configuration

```bash
terraform fmt -recursive

terraform validate
```

### Review the execution plan

```bash
terraform plan
```

### Provision AWS infrastructure

After reviewing the execution plan:

```bash
terraform apply
```

Review the proposed changes and confirm the operation when prompted.

### Terraform EC2 provisioning evidence

![Terraform EC2 Instance](screenshots/19-terraform-ec2-instance.png)

### Terraform state list

To view resources tracked by Terraform:

```bash
terraform state list
```

![Terraform Initial State List](screenshots/20-terraform-initial-state-list.png)

### Terraform state locking

Terraform uses S3 native lockfile-based state locking to help prevent concurrent operations from modifying the same state.

![Terraform State Locking](screenshots/21-terraform-state-locking.png)

### Terraform EKS infrastructure

The Terraform configuration also provisions the required Amazon EKS infrastructure and associated AWS resources.

![Terraform EKS Cluster](screenshots/22-terraform-eks-cluster.png)

### S3 remote backend evidence

![Terraform S3 Remote Backend](screenshots/17-terraform-s3-remote-backend.png)

## 9. Amazon EKS Cluster

After Terraform provisioning, the Amazon EKS cluster is available in the AWS account.

Project cluster details:

| Configuration | Value |
|---|---|
| Cluster name | `MediOps-360-eks` |
| Region | `ap-south-1` |
| Kubernetes version | `1.37` |
| Worker nodes | 2 |
| Node group | Managed Node Group |

### EKS cluster overview

![EKS Cluster Overview](screenshots/06-eks-cluster-overview.png)

### EKS cluster created in AWS

![EKS Cluster Created in AWS](screenshots/23-eks-cluster-created-aws.png)

### EKS networking

![EKS Cluster Networking](screenshots/13-eks-cluster-networking.png)

### EC2 instances and worker nodes

![EC2 Instances and Worker Nodes](screenshots/16-ec2-instance-and-worker-nodes.png)

### EKS resources and node group

![EKS Cluster Resources and Node Group](screenshots/14-eks-cluster-resources-nodes-node-group.png)

### EKS add-ons

![EKS Add-ons](screenshots/15-eks-add-ons.png)

## 10. Connect kubectl to Amazon EKS

Configure your local kubeconfig:

```bash
aws eks update-kubeconfig \
  --region ap-south-1 \
  --name MediOps-360-eks
```

Verify cluster connectivity:

```bash
kubectl cluster-info
```

Check worker nodes:

```bash
kubectl get nodes -o wide
```

## 11. Deploy PostgreSQL and Application Workloads

The Kubernetes manifests are maintained in the `kubernetes/` directory.

The deployment includes:

- Application namespace
- PostgreSQL StatefulSet
- PostgreSQL Service
- Persistent Volume Claim
- StorageClass
- Backend Deployment and Service
- Frontend Deployment and NodePort Service
- ConfigMap and database Secret

Apply the Kubernetes manifests in the correct dependency order. For example:

```bash
kubectl apply -f kubernetes/namespace.yaml

kubectl apply -f kubernetes/storageclass.yaml

kubectl apply -f kubernetes/postgres-configmap.yaml

kubectl apply -f kubernetes/postgres.yaml
```

Ensure the database is ready before deploying the application workloads.

```bash
kubectl get pods -n mediops360
```

Apply the backend and frontend manifests:

```bash
kubectl apply -f kubernetes/backend.yaml

kubectl apply -f kubernetes/frontend.yaml
```

Check deployments:

```bash
kubectl get deployments -n mediops360
```

Check services:

```bash
kubectl get services -n mediops360
```

Check all pods:

```bash
kubectl get pods -n mediops360 -o wide
```

![Kubernetes Workloads](screenshots/07-eks-kubernetes-workloads.png)

### All Kubernetes resources

![Kubernetes Resources](screenshots/11-k8s-all-resources.png)

## 12. Access the MediOps-360 Application

The frontend is exposed through a Kubernetes NodePort Service.

The configured NodePort is:

```text
30080
```

Retrieve the service details:

```bash
kubectl get svc -n mediops360
```

For external access, use the public IP or DNS of a reachable EKS worker node together with the NodePort, provided the network and security-group rules permit the traffic.

```text
http://<WORKER-NODE-PUBLIC-IP>:30080
```

Do not use the historical IP as a current endpoint; the demonstration infrastructure has been decommissioned.

![MediOps-360 Application External Access Through EKS NodePort](screenshots/12-mediops360-app-eks-nodeport-external-access.png)

## 13. Install and Configure Argo CD

Argo CD is used to implement GitOps-based continuous delivery.

Install Argo CD using its official installation manifests, without Helm:

```bash
kubectl create namespace argocd

kubectl apply -n argocd \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

Wait for the Argo CD pods:

```bash
kubectl get pods -n argocd
```

Expose the Argo CD API server locally:

```bash
kubectl port-forward svc/argocd-server \
  -n argocd 8080:443
```

Retrieve the initial administrator password:

```bash
kubectl get secret argocd-initial-admin-secret \
  -n argocd \
  -o jsonpath="{.data.password}" | base64 -d

echo
```

Log in to the Argo CD CLI:

```bash
argocd login localhost:8080
```

Use the initial administrator username `admin` and the retrieved password. Change the initial password after setup.

## 14. Configure Argo CD GitOps Application

Argo CD monitors the Kubernetes configuration stored in GitHub.

The GitOps workflow:

```text
GitHub Repository
       |
       v
Kubernetes Manifests
       |
       v
    Argo CD
       |
       v
Compare Desired State
       |
       v
Synchronize Resources
       |
       v
Amazon EKS Cluster
```

Create or apply the Argo CD Application manifest from the `argocd/` directory.

```bash
kubectl apply -f argocd/
```

Check the application:

```bash
argocd app list
```

Check application status:

```bash
argocd app get mediops360
```

### Argo CD application status

![Argo CD Application](screenshots/08-argocd-application.png)

### Argo CD resource tree

![Argo CD Resource Tree](screenshots/09-argocd-resource-tree.png)

## 15. Argo CD Self-Healing Demonstration

This project demonstrates Argo CD self-healing by introducing manual configuration drift.

**Demonstration:**

1. Initial state: 2 frontend replicas.
2. Manual change: scale the Deployment to 1 replica.
3. Argo CD detects configuration drift.
4. Self-heal restores the desired replica count to 2.

Example manual scaling command:

```bash
kubectl scale deployment frontend \
  --replicas=1 \
  -n mediops360
```

The Git-managed desired configuration remains at 2 replicas. With automated synchronization and self-heal enabled, Argo CD reconciles the Deployment back to the desired state.

![Argo CD Self-Healing Replica Restoration](screenshots/10-argocd-self-healing-replica-restoration.png)

---

# Project Verification

Useful commands for checking the deployed application:

### Kubernetes nodes

```bash
kubectl get nodes -o wide
```

### Kubernetes pods

```bash
kubectl get pods -n mediops360 -o wide
```

### Kubernetes deployments

```bash
kubectl get deployments -n mediops360
```

### Kubernetes services

```bash
kubectl get services -n mediops360
```

### Argo CD application

```bash
argocd app get mediops360
```

### Application health endpoint

When the application is accessible:

```bash
curl http://<APPLICATION-ENDPOINT>/api/health
```

The backend health endpoint checks application and database connectivity.

---

# Infrastructure Cleanup

To avoid unnecessary AWS charges, destroy resources that are no longer required.

Before destroying infrastructure, review the Terraform plan:

```bash
cd terraform

terraform plan -destroy
```

After verifying the resources to be removed:

```bash
terraform destroy
```

Confirm the operation when prompted.

**Important:** Terraform resources and the S3 backend are separate considerations. The remote state bucket was configured separately and should be retained if you need the state file. Do not manually delete the backend bucket while it is still needed.

![Terraform Destroy](screenshots/24-terraform-destroy.png)

---

# Security Considerations

- Store credentials in Jenkins Credentials or an appropriate secrets manager.
- Do not commit `terraform.tfvars`, private keys, database passwords, or Kubernetes Secret manifests containing real credentials.
- Use IAM roles and least-privilege permissions.
- Enable encryption for Terraform remote state.
- Use S3 state locking to reduce concurrent state modification risks.
- Scan source files and container images with Trivy.
- Use SonarQube for source code quality analysis.
- Use non-root container users where supported.
- Restrict public access to cluster endpoints and application services.
- Rotate default passwords and remove unused credentials.

# Project Highlights

- AWS infrastructure provisioning using Terraform.
- Remote Terraform state management with Amazon S3.
- Jenkins-based CI/CD automation.
- SonarQube code quality analysis.
- Trivy filesystem and container image security scanning.
- Docker image creation and Docker Hub publishing.
- Kubernetes application deployment on Amazon EKS.
- PostgreSQL StatefulSet with persistent storage.
- Argo CD GitOps continuous delivery.
- Automated synchronization and self-healing demonstration.
- AWS infrastructure cleanup using Terraform.

# Author

**Irfan Ahmad**  
DevOps Engineer

- GitHub: [Irfan-devops1](https://github.com/Irfan-devops1)
- Project Repository: [IAB-HospitalOS-MediOps-360](https://github.com/Irfan-devops1/IAB-HospitalOS-MediOps-360)
- LinkedIn: [Irfan Ahmad](https://www.linkedin.com/in/irfan-ahmad-1b52098b/)

---

**Project Developed and Deployed by Irfan Ahmad — DevOps Engineer**

*IAB HospitalOS — MediOps-360 | AWS DevSecOps | Kubernetes | GitOps*

