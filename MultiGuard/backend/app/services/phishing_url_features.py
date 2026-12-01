import ipaddress
import math
import re

import pandas as pd

from urllib.parse import urlparse


FEATURE_COLUMNS = [
    "url_length",
    "has_ip_address",
    "dot_count",
    "https_flag",
    "url_entropy",
    "token_count",
    "subdomain_count",
    "query_param_count",
    "tld_length",
    "path_length",
    "has_hyphen_in_domain",
    "number_of_digits",
    "tld_popularity",
    "suspicious_file_extension",
    "domain_name_length",
    "percentage_numeric_chars"
]


def extract_url_features(url: str) -> pd.DataFrame:
    """
    Extracts the 16 numerical features for the trained phishing URL
    detection model, including URL length, IP address presence, dot count,
    HTTPS usage, Shannon entropy, token count, subdomain count, query
    parameter count, TLD length, path length, hyphens in the domain,
    number of digits, TLD popularity, suspicious file extensions, domain
    name length, and percentage of numeric characters.
    """

    url = url.strip()

    # Add a scheme if one was not provided
    if not url.startswith(("http://", "https://")):
        url = "http://" + url

    parsed = urlparse(url)

    domain = parsed.netloc
    path = parsed.path
    query = parsed.query

    domain_without_port = domain.split(":")[0]

    # URL length
    url_length = len(url)

    # Check whether the domain is an IP address
    try:
        ipaddress.ip_address(domain_without_port)
        has_ip_address = 1
    except ValueError:
        has_ip_address = 0

    dot_count = url.count(".")

    https_flag = int(parsed.scheme == "https")

    # Calculate Shannon entropy
    frequencies = {}

    for char in url:
        frequencies[char] = frequencies.get(char, 0) + 1

    url_entropy = 0.0

    if url:
        for count in frequencies.values():
            probability = count / len(url)
            url_entropy -= probability * math.log2(probability)

    # Count URL tokens
    tokens = [
        token
        for token in re.split(r"[/\-_.?=&:]+", url)
        if token
    ]

    token_count = len(tokens)

    domain_parts = domain_without_port.split(".")

    subdomain_count = max(len(domain_parts) - 2, 0)

    query_param_count = (
        0 if not query else len(query.split("&"))
    )

    tld = domain_parts[-1] if len(domain_parts) > 1 else ""

    tld_length = len(tld)

    path_length = len(path)

    has_hyphen_in_domain = int("-" in domain_without_port)

    number_of_digits = sum(char.isdigit() for char in url)

    common_tlds = {
        "com", "org", "net", "edu", "gov",
        "in", "co", "uk", "de", "io"
    }

    tld_popularity = int(tld.lower() in common_tlds)

    suspicious_extensions = (
        ".exe", ".scr", ".zip", ".rar",
        ".bat", ".cmd", ".msi", ".apk"
    )

    suspicious_file_extension = int(
        any(path.lower().endswith(ext) for ext in suspicious_extensions)
    )

    domain_name_length = len(domain_without_port)

    percentage_numeric_chars = (
        number_of_digits / len(url) * 100 if url else 0.0
    )

    values = [
        url_length,
        has_ip_address,
        dot_count,
        https_flag,
        url_entropy,
        token_count,
        subdomain_count,
        query_param_count,
        tld_length,
        path_length,
        has_hyphen_in_domain,
        number_of_digits,
        tld_popularity,
        suspicious_file_extension,
        domain_name_length,
        percentage_numeric_chars
    ]

    return pd.DataFrame(
        [values],
        columns=FEATURE_COLUMNS
    )
