resource "random_id" "name_suffix" {
  byte_length = var.random_suffix_bytes

  # Keep the suffix stable unless naming inputs change.
  keepers = {
    project_name    = var.project_name
  }
}
