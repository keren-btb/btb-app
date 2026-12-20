"""Makes the BtB Android app's signing key from a secret phrase.

Android only installs a new version of an app over the old one when both are signed with the
same key. GitHub builds the app on a fresh computer each time, so instead of storing a key file
this script makes the key from the BTB_SIGNING_SEED secret (kept in the repo's GitHub secrets,
never in the code). The same phrase always gives exactly the same key and certificate.

Usage: BTB_SIGNING_SEED=... python3 make_signing_key.py OUT.p12 STORE_PASSWORD
The key's alias in the file is "btb".
"""
import datetime
import hashlib
import math
import os
import random
import sys

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.x509.oid import NameOID

E = 65537
SMALL_PRIMES = [p for p in range(3, 2000) if all(p % q for q in range(2, int(p ** 0.5) + 1))]


def probably_prime(n, rng):
    if any(n % p == 0 for p in SMALL_PRIMES):
        return n in SMALL_PRIMES
    d, r = n - 1, 0
    while d % 2 == 0:
        d //= 2
        r += 1
    for _ in range(40):
        a = rng.randrange(2, n - 2)
        x = pow(a, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(r - 1):
            x = pow(x, 2, n)
            if x == n - 1:
                break
        else:
            return False
    return True


def prime(rng, bits):
    while True:
        n = rng.getrandbits(bits) | (3 << (bits - 2)) | 1
        if (n - 1) % E != 0 and probably_prime(n, rng):
            return n


def main():
    out, store_password = sys.argv[1], sys.argv[2]
    seed = os.environ.get("BTB_SIGNING_SEED", "")
    if len(seed) < 20:
        sys.exit("BTB_SIGNING_SEED is missing or shorter than 20 characters.")
    digest = hashlib.sha512(b"btb-android-signing-v1:" + seed.encode("utf-8")).digest()
    rng = random.Random(int.from_bytes(digest, "big"))

    p = prime(rng, 1024)
    q = prime(rng, 1024)
    while q == p:
        q = prime(rng, 1024)
    if p < q:
        p, q = q, p
    n = p * q
    d = pow(E, -1, math.lcm(p - 1, q - 1))
    key = rsa.RSAPrivateNumbers(
        p, q, d, rsa.rsa_crt_dmp1(d, p), rsa.rsa_crt_dmq1(d, q), rsa.rsa_crt_iqmp(p, q),
        rsa.RSAPublicNumbers(E, n),
    ).private_key()

    name = x509.Name([
        x509.NameAttribute(NameOID.COMMON_NAME, "BtB Escape Rooms"),
        x509.NameAttribute(NameOID.ORGANIZATION_NAME, "BtB Escape Rooms"),
        x509.NameAttribute(NameOID.COUNTRY_NAME, "NZ"),
    ])
    utc = datetime.timezone.utc
    cert = (
        x509.CertificateBuilder()
        .subject_name(name).issuer_name(name)
        .public_key(key.public_key())
        .serial_number(1)
        .not_valid_before(datetime.datetime(2026, 12, 1, tzinfo=utc))
        .not_valid_after(datetime.datetime(2076, 12, 1, tzinfo=utc))
        .sign(key, hashes.SHA256())  # RSA PKCS#1 v1.5: the same bytes every time
    )
    data = pkcs12.serialize_key_and_certificates(
        b"btb", key, cert, None,
        serialization.BestAvailableEncryption(store_password.encode("utf-8")),
    )
    with open(out, "wb") as f:
        f.write(data)
    print("Signing certificate SHA-256:", cert.fingerprint(hashes.SHA256()).hex(":").upper())


if __name__ == "__main__":
    main()
