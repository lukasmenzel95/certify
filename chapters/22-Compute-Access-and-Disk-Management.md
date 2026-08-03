---
tags:
  - gcp-ace
  - compute-engine
  - os-login
  - disks
  - snapshots
video-timestamp: "08:58:19 - 09:37:18"
related:
  - "[[13-Block-Storage]]"
  - "[[14-Compute-Engine-VM-Config]]"
  - "[[05-Service-Accounts]]"
---

# Chapter 22 — VM Access Methods & Disk Lifecycle Management

## Windows VMs and RDP

- Windows Server images come with/without "Desktop Experience" — pick a Desktop Experience variant if you need the GUI.
- Windows instances generally need more resources than a minimal Linux VM (course used at least E2-medium).
- Console provides a **"set Windows password"** action (creates the account if it doesn't exist) and a **download RDP file** shortcut — combined with any standard RDP client (built into Windows; free app on macOS/App Store; third-party clients exist for Linux).
- Port **3389** (RDP) is open by default in GCP's default firewall rules, so connectivity issues are more often password/credential-related than firewall-related — worth checking credentials before assuming a network/firewall problem.

## OS Login (SSH without managing keys yourself)

- **OS Login** links SSH access directly to Cloud IAM, removing the need to distribute/manage individual SSH keys per VM.
- Benefits: Linux OS accounts map to Google identities; SSH permissions are controlled and updated dynamically via IAM; can integrate with AD/LDAP for unified identity; supports 2-step verification (Google Authenticator, SMS, phone prompt, security keys, OTP).
- Enabled via an instance metadata flag (`enable-oslogin: true`) — visible under the VM's metadata once set.
- Two relevant IAM roles: **Compute OS Admin Login** (administrator-level login) vs. **Compute OS Login** (standard, non-admin login) — the exam-relevant distinction is admin vs. non-admin access granted purely through IAM role assignment, no SSH key exchange required.

## Persistent Disk lifecycle (practical operations)

Building on the disk **types** covered in [[13-Block-Storage]], the operational lifecycle:

1. **Create a standalone disk** (zonal or regional), independent of any VM, choosing source (blank, image, snapshot, instant snapshot, or archive snapshot) and disk type.
2. **Attach it** to a VM at creation time or later via the instance's edit screen (must be in the same zone as the VM to mount it — no cross-zone attachment).
3. **Format and mount from inside the VM** (Linux): identify the raw device (e.g. `lsblk`, `df -h`) — device naming (`/dev/sda`, `/dev/sdb`, ...) is assigned in mount order and **isn't guaranteed to put the boot disk first**, so always verify which device is which before formatting. Format the new disk with a filesystem (**ext4** is the common recommendation — it doesn't require manual partitioning and supports later resizing), then mount it to a directory.
4. **Persist the mount across reboots** via `/etc/fstab` — critical gotcha: the mount options field must include a fallback like **`nofail`**, or a failure to mount that disk on boot can prevent the entire VM from booting successfully. This is a realistic operational trap worth remembering for scenario questions about VM boot failures after adding a disk.

## Snapshots

- Three snapshot types, trading off speed vs. redundancy vs. lifecycle coupling:

| Type | Relative speed (course's own empirical observation, not officially documented) | Redundancy | Deleted with source disk? |
|---|---|---|---|
| Standard | Tens of minutes | Yes | No — persists independently |
| Instant | Seconds to minutes | No | **Yes** — tied to the source disk's lifecycle |
| Archive | Tens of minutes to hours | Yes | No — persists independently |

- **Snapshot scheduling**: can be attached to a disk at creation time, with configurable frequency (hourly/daily/weekly) and retention count (e.g. auto-delete after 14 days).
- **Restoring a snapshot** = create a **new disk** sourced from that snapshot, then attach/mount it to a VM (replacing or alongside the current disk) — there is no in-place "revert," only disk recreation from a snapshot.

## Disk copy/replication options — disambiguated

The console offers several disk-duplication actions that sound similar but serve distinct purposes (confirmed via hands-on testing in the course, since Google's own docs were unclear here):

- **Resize**: only ever **increases** capacity, never decreases — and resizing a disk still attached as a boot disk while the instance definition considers it unsupported for architecture changes (capacity resize itself works live).
- **Clone disk**: creates an independent, immediately usable **copy** of a disk (optionally in a different region) — no ongoing relationship to the source afterward.
- **Create secondary disk**: sets up **asynchronous replication** to a disk in another zone/region for disaster recovery — critically, the secondary disk **cannot be attached to any VM while replication is active**; it must be detached from replication first, which breaks the replication relationship.
- **Create image**: captures a single disk (not a whole instance) as a reusable image — useful when you specifically want to reproduce just that one disk rather than an entire VM's disk set; supports multi-region distribution and **image families** (referencing a family always resolves to its latest non-deprecated image).
- **Create machine image**: captures an **entire instance**, including all attached disks (not just one) — restoring from it recreates every disk that was attached at capture time, with data intact.

## SSH access without pre-existing keys

A common scenario: "no one has any SSH keys on this instance — how do you connect?" Both of these work out of the box, because each **generates a key pair and injects the public key** into instance/project metadata (or uses OS Login if it's enabled):

- The **Cloud Console's browser SSH button** ("SSH" in the VM list / Connect column).
- **`gcloud compute ssh INSTANCE`** from any authenticated shell, including Cloud Shell.

Neither requires you to have created a key beforehand. Additional flags: `--tunnel-through-iap` forces IAP TCP forwarding (mandatory when the VM has no external IP — see [[27-Advanced-Networking-and-Connectivity]]), and `--internal-ip` connects over the internal address from within the VPC.

Distractors to reject: a load balancer is not a remote-access mechanism, and **RDP is for Windows** — it is not the login path for a Linux VM.

For a fleet where security needs to trace *who* accessed *which* instance, the recommended approach is **OS Login with per-user keys tied to Google identities**, granting `roles/compute.osLogin` (or `roles/compute.osAdminLogin` for sudo) to a **Google Group** — access is then revoked by removing group membership, and every session is attributable in the audit logs. Manually distributing and rotating shared SSH keys is the anti-pattern.

## Snapshots are global resources

A persistent disk snapshot is a **global** resource, not a zonal one. That single fact drives the standard answer to "duplicate this VM into another zone (or region) with the fewest steps":

1. Take a snapshot of the source VM's boot disk.
2. Create a **new disk from that snapshot directly in the target zone**.
3. Launch a VM from that disk with matching machine type/metadata.

There is no "move a disk between zones" operation, so restoring into the source zone and then trying to relocate it is strictly more work. Building an instance template and MIG is over-engineering when the requirement is to clone one VM. Live migration is unrelated — it only moves a running VM between hosts *within* a zone during maintenance.

Snapshots are also **incremental** after the first one (only changed blocks are stored, though you can delete any snapshot safely — Google reconciles the chain), and they can be copied to other regions and used to create images.

## Exam-relevant takeaways

- OS Login = IAM-driven SSH access management; know it eliminates manual SSH key distribution and is controlled via the Compute OS (Admin) Login IAM roles.
- RDP (port 3389) is open by default in GCP — Windows connection issues are more likely a credentials problem than a firewall one.
- Disk device naming order is not guaranteed — always confirm which device is the new disk before formatting to avoid destroying the boot disk.
- `nofail` in `/etc/fstab` is a critical safety net when persisting a disk mount — omitting it risks the VM failing to boot.
- Standard/Archive snapshots are decoupled from the source disk's lifecycle; Instant snapshots are not (deleted with the disk) — a likely exam trade-off question (speed vs. durability of the backup).
- Restoring a snapshot always means creating a new disk from it, not reverting the existing disk in place.

- Both the console SSH button and `gcloud compute ssh` **auto-generate and inject a key**, so "nobody has existing SSH keys" never rules them out. RDP is Windows-only; a load balancer is not an access method.
- For an auditable fleet, grant `roles/compute.osLogin` / `osAdminLogin` to a **Google Group** with OS Login enabled — revocation is a membership change and every session is attributable.
- **Snapshots are global resources**, which is why "snapshot the boot disk → create a disk from it in the target zone → launch a VM" is the fewest-steps way to duplicate a VM into another zone. There is no cross-zone disk move.

See also: [[13-Block-Storage]], [[14-Compute-Engine-VM-Config]], [[05-Service-Accounts]]
