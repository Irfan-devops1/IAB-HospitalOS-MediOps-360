# IAB HospitalOS — MediOps-360
## Complete Installation and Deployment Guide

This guide explains how to deploy **IAB HospitalOS — MediOps-360** from scratch using AWS, Terraform, Jenkins, Docker, Amazon EKS, Kubernetes, and Argo CD.

It is intended for DevOps engineers and cloud enthusiasts who want to understand and reproduce the complete end-to-end DevSecOps implementation.

**Project Repository:** [IAB-HospitalOS-MediOps-360](https://github.com/Irfan-devops1/IAB-HospitalOS-MediOps-360)

**Author:** Irfan Ahmad — DevOps Engineer

---

## Table of Contents

1. Prerequisites
2. Clone the GitHub Repository
3. Run the Application Locally
4. Configure AWS Access
5. Provision AWS Infrastructure with Terraform
6. Configure Jenkins CI/CD
7. Integrate SonarQube and Trivy
8. Build and Publish Docker Images
9. Connect to Amazon EKS
10. Configure Kubernetes Storage
11. Deploy PostgreSQL and Application Workloads
12. Access the Application
13. Install Argo CD
14. Configure Argo CD GitOps
15. Demonstrate Argo CD Self-Healing
16. Verify the Deployment
17. Infrastructure Cleanup
18. Security Best Practices

---

## 1. Prerequisites

Prepare the following tools and accounts:

| Requirement | Purpose |
|---|---|
| AWS Account | Cloud infrastructure |
| AWS CLI | AWS resource management |
| Terraform | Infrastructure provisioning |
| Git | Source code management |
| GitHub Account | Source repository |
| Jenkins | CI/CD automation |
| Docker | Container builds |
| Docker Hub | Container image registry |
| SonarQube | Code quality analysis |
| Trivy | Security scanning |
| kubectl | Kubernetes management |
| Amazon EKS | Managed Kubernetes |
| Argo CD | GitOps deployment |

Use an appropriate AWS IAM identity or EC2 instance role with the permissions required by your Terraform configuration and EKS operations.

Avoid hardcoding AWS access keys in project files.

## 2. Clone the GitHub Repository

```bash
git clone https://github.com/Irfan-devops1/IAB-HospitalOS-MediOps-360.git

cd IAB-HospitalOS-MediOps-360
```

Check the repository:

```bash
ls -la
```

## 3. Run the Application Locally

The project includes Docker Compose configuration for running the frontend, backend, and PostgreSQL database locally.

Check Docker:

```bash
docker --version
docker compose version
```

Build and start the application:

```bash
docker compose up -d --build
```

Check containers:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

Stop the application:

```bash
docker compose down
```

To remove the local database volume as well, review the consequences before running:

```bash
docker compose down -v
```

## 4. Configure AWS Access

Configure AWS CLI using an IAM identity or an EC2 instance profile.

Verify AWS access:

```bash
aws sts get-caller-identity
```

Confirm the required AWS region:

```bash
aws configure get region
```

The demonstration infrastructure used:

```text
Region: ap-south-1
```

## 5. Provision AWS Infrastructure with Terraform

Navigate to the Terraform directory:

```bash
cd terraform
```

Review the Terraform configuration:

```bash
ls -la
```

Important files include:

```text
main.tf
variables.tf
outputs.tf
modules/
```

Configure your local `terraform.tfvars` according to the variables required by the project.

Do not commit sensitive values or private keys.

### 5.1 S3 Remote Backend

The project uses Amazon S3 for remote Terraform state storage.

Historical backend configuration:

| Configuration | Value |
|---|---|
| Bucket | `mediops360-terraform-state-irfan007-bucket` |
| State key | `mediops360/dev/terraform.tfstate` |
| Region | `ap-south-1` |
| Encryption | Enabled |
| State locking | S3 native lockfile |

The backend configuration uses:

```hcl
use_lockfile = true
```

For a new deployment, create and configure a suitable S3 bucket before initializing Terraform. Use a bucket name you own and update the backend configuration accordingly.

Enable bucket versioning and encryption. Ensure the IAM identity has the permissions required for backend access and lockfile operations.

### 5.2 Initialize Terraform

```bash
terraform init
```

### 5.3 Format and Validate

```bash
terraform fmt -recursive

terraform validate
```

### 5.4 Review the Execution Plan

```bash
terraform plan
```

### 5.5 Provision Infrastructure

After reviewing the execution plan:

```bash
terraform apply
```

Review the proposed changes and confirm when prompted.

Record the Terraform outputs for use in subsequent deployment steps.

## 6. Configure Jenkins CI/CD

Install Jenkins on your chosen Jenkins host and configure the required tools.

Required Jenkins tools:

- NodeJS 22
- Docker
- SonarQube
- Trivy

Configure Jenkins credentials:

| Credential ID | Purpose |
|---|---|
| `github-mediops-read` | GitHub repository access |
| `dockerhub-mediops` | Docker Hub authentication |

Configure the SonarQube server in Jenkins with the server name:

```text
MediOps-SonarQube
```

### 6.1 Create the Jenkins Pipeline

1. Create a Jenkins Pipeline job.
2. Connect the GitHub repository.
3. Configure the repository's `Jenkinsfile`.
4. Configure a GitHub webhook if automatic builds are required.
5. Run the pipeline.

### 6.2 Pipeline Stages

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

The pipeline automates application validation, code quality analysis, filesystem security scanning, image building, image vulnerability scanning, and image publishing.

## 7. Integrate SonarQube and Trivy

### 7.1 SonarQube

Configure SonarQube in Jenkins and integrate the scanner into the Jenkins pipeline.

SonarQube helps identify:

- Code quality issues
- Bugs
- Code smells
- Maintainability problems
- Security-related findings

### 7.2 Trivy

Trivy scans the project filesystem and Docker images.

The filesystem scan excludes Terraform files and directories using:

```bash
--skip-dirs terraform
```

The pipeline performs image scanning before publishing Docker images.

Configure the Trivy version and scan options to match the Jenkinsfile in the repository.

## 8. Build and Publish Docker Images

The Jenkins pipeline builds two application images.

**Backend:**

```text
irfanahmadbhat/mediops360-backend
```

**Frontend:**

```text
irfanahmadbhat/mediops360-frontend
```

The pipeline tags images using the Jenkins build number and publishes them to Docker Hub.

Verify the published images in your Docker Hub repository.

## 9. Connect to Amazon EKS

Configure kubeconfig using the cluster name and AWS region:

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

The demonstration used an Amazon EKS managed node group with two worker nodes.

## 10. Configure Kubernetes Storage

The Kubernetes manifests are maintained in the `kubernetes/` directory.

The project uses a gp3 StorageClass and Amazon EBS CSI for persistent storage.

Review:

```bash
cat kubernetes/storageclass.yaml
```

Apply the namespace and StorageClass:

```bash
kubectl apply -f kubernetes/namespace.yaml

kubectl apply -f kubernetes/storageclass.yaml
```

Verify:

```bash
kubectl get storageclass
```

Ensure the EBS CSI driver is installed and the cluster IAM configuration allows volume provisioning.

## 11. Deploy PostgreSQL and Application Workloads

The deployment includes:

- PostgreSQL StatefulSet
- PostgreSQL Service
- Persistent Volume Claim
- ConfigMap
- Kubernetes Secret
- Backend Deployment and Service
- Frontend Deployment and NodePort Service

Apply the PostgreSQL configuration:

```bash
kubectl apply -f kubernetes/postgres-configmap.yaml

kubectl apply -f kubernetes/postgres.yaml
```

Check PostgreSQL resources:

```bash
kubectl get pods,pvc,svc -n mediops360
```

Ensure PostgreSQL is ready before deploying the application.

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

Check pods:

```bash
kubectl get pods -n mediops360 -o wide
```

Use the actual Secret keys and environment variable names defined in the repository manifests. Do not put real database passwords in Git.

## 12. Access the Application

The frontend is exposed through a Kubernetes NodePort Service.

The demonstration used:

```text
NodePort: 30080
```

Check the service:

```bash
kubectl get svc -n mediops360
```

For external access, use the public IP or DNS of a reachable worker node together with the NodePort, provided the network and security-group rules permit traffic.

```text
http://<WORKER-NODE-PUBLIC-IP>:30080
```

Do not use the historical demonstration IP as a current endpoint. The original infrastructure has been decommissioned.

Verify backend health when the application is accessible:

```bash
curl http://<APPLICATION-ENDPOINT>/api/health
```

## 13. Install Argo CD

Argo CD provides GitOps-based continuous delivery.

Install Argo CD without Helm:

```bash
kubectl create namespace argocd

kubectl apply -n argocd \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

Check the pods:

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

Log in using the Argo CD CLI:

```bash
argocd login localhost:8080
```

Use the username `admin` and the retrieved password. Change the initial password after setup.

## 14. Configure Argo CD GitOps

Argo CD monitors the Kubernetes manifests stored in GitHub.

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

Review the Application manifest in the `argocd/` directory.

Ensure its repository URL, target branch, and manifest path match your actual GitHub repository.

Apply the appropriate Application manifest:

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

## 15. Demonstrate Argo CD Self-Healing

The project demonstrates Argo CD self-healing by introducing manual configuration drift.

Initial desired state:

```text
Frontend replicas: 2
```

Manually scale the Deployment to one replica:

```bash
kubectl scale deployment frontend \
  --replicas=1 \
  -n mediops360
```

With automated synchronization and self-healing enabled, Argo CD detects the difference between the live cluster and the Git-managed desired state.

It reconciles the Deployment back to two replicas.

Verify:

```bash
kubectl get deployment frontend -n mediops360
```

## 16. Verify the Deployment

Useful verification commands:

**Kubernetes nodes**

```bash
kubectl get nodes -o wide
```

**Kubernetes pods**

```bash
kubectl get pods -n mediops360 -o wide
```

**Kubernetes deployments**

```bash
kubectl get deployments -n mediops360
```

**Kubernetes services**

```bash
kubectl get services -n mediops360
```

**Persistent volumes**

```bash
kubectl get pv,pvc -n mediops360
```

**Argo CD application**

```bash
argocd app get mediops360
```

**Application health endpoint**

```bash
curl http://<APPLICATION-ENDPOINT>/api/health
```

## 17. Infrastructure Cleanup

To avoid unnecessary AWS charges, remove infrastructure that is no longer required.

Navigate to the Terraform directory:

```bash
cd terraform
```

Review the destruction plan:

```bash
terraform plan -destroy
```

After verifying the resources:

```bash
terraform destroy
```

Confirm the operation when prompted.

**Important:** The S3 remote state bucket is separate from the resources managed by Terraform. Retain it if you need the remote state file. Also review retained EBS volumes, snapshots, Elastic IPs, and other billable resources before considering cleanup complete.

## 18. Security Best Practices

- Store credentials in Jenkins Credentials or an appropriate secrets manager.
- Never commit `terraform.tfvars`, private keys, or real database credentials.
- Use IAM roles and least-privilege permissions.
- Enable encryption for Terraform remote state.
- Use S3 state locking to reduce concurrent state modification risks.
- Scan source files and container images with Trivy.
- Use SonarQube for source code quality analysis.
- Use non-root container users where supported.
- Restrict public access to cluster endpoints and application services.
- Change default passwords and rotate unused credentials.

---

## Project Information

**Project:** IAB HospitalOS — MediOps-360

**Developer:** Irfan Ahmad — DevOps Engineer

**GitHub:** [Irfan-devops1](https://github.com/Irfan-devops1)

**Repository:** [IAB-HospitalOS-MediOps-360](https://github.com/Irfan-devops1/IAB-HospitalOS-MediOps-360)

**LinkedIn:** [Irfan Ahmad](https://www.linkedin.com/in/irfan-ahmad-1b52098b/)

---

*This guide documents the project implementation and provides a starting point for reproducing the deployment. Review the actual Terraform variables, Kubernetes manifests, Jenkinsfile, IAM permissions, and AWS costs before running commands in a new environment.*
