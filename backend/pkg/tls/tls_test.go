package tls

import (
	"crypto/tls"
	"crypto/x509"
	"os"
	"path/filepath"
	"testing"

	"github.com/sirupsen/logrus"
	"github.com/stretchr/testify/require"
)

func TestCertificateLifecycle(t *testing.T) {
	dir := t.TempDir()
	shared := filepath.Join(dir, "shared")
	logger := logrus.NewEntry(logrus.New())
	cert, key, err := GenerateCertificates(dir, shared, logger)
	require.NoError(t, err)
	ca, err := os.ReadFile(filepath.Join(shared, "rootCA.pem"))
	require.NoError(t, err)
	roots := x509.NewCertPool()
	require.True(t, roots.AppendCertsFromPEM(ca))
	load := func() []byte {
		t.Helper()
		pair, err := tls.LoadX509KeyPair(cert, key)
		require.NoError(t, err)
		leaf, err := x509.ParseCertificate(pair.Certificate[0])
		require.NoError(t, err)
		_, err = leaf.Verify(x509.VerifyOptions{Roots: roots, DNSName: "localhost"})
		require.NoError(t, err)
		return leaf.Raw
	}
	first := load()
	_, _, err = GenerateCertificates(dir, shared, logger)
	require.NoError(t, err)
	require.Equal(t, first, load())
	require.NoError(t, os.WriteFile(cert, []byte("interrupted write"), 0600))
	_, _, err = GenerateCertificates(dir, shared, logger)
	require.NoError(t, err)
	require.NotEqual(t, first, load())
}

func TestCertificateDirectoryErrors(t *testing.T) {
	dir := t.TempDir()
	file := filepath.Join(dir, "file")
	require.NoError(t, os.WriteFile(file, nil, 0600))
	logger := logrus.NewEntry(logrus.New())
	_, _, err := GenerateCertificates(file, dir, logger)
	require.ErrorContains(t, err, "certificate directory")
	_, _, err = GenerateCertificates(dir, file, logger)
	require.ErrorContains(t, err, "shared certificate directory")
}
