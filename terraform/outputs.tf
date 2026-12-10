output "instance_id" {
  description = "output id of the instance"
  value       = aws_instance.myec2.id

}
output "instance_public_ip" {
  description = "output pubic ip of Ec2"
  value       = aws_instance.myec2.public_ip
}
output "instance_public_dns" {
  description = "output Ec2 public dns"
  value       = aws_instance.myec2.public_dns
}
