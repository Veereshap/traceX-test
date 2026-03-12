// app/submit-evidence/page.tsx

"use client";
import { useRef, useState, useEffect } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Heading,
  Text,
  useToast,
  Select,
  Alert,
  AlertIcon,
  Spinner,
} from "@chakra-ui/react";
import { addEvidence, isCollectorOrAdmin, getName } from "@/utils/helpers";
import { useStorageUpload } from "@thirdweb-dev/react";
import { convertIPFSUriToUrl } from "@/utils/helpers";
import { useRouter } from "next/navigation";

export default function SubmitEvidence() {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [hasAccess, setHasAccess] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [file, setFile] = useState<File[]>([]);
  const [evidenceType, setEvidenceType] = useState<number>(0);
  const toast = useToast();
  const router = useRouter();

  const caseIdRef = useRef<HTMLInputElement>(null);
  const evidenceIdRef = useRef<HTMLInputElement>(null);
  const officerNameRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const evidenceDescriptionRef = useRef<HTMLTextAreaElement>(null);

  const generateRandomId = (): string => {
    const digits = '0123456789';
    let id = '';
    for (let i = 0; i < 6; i++) {
      id += digits[Math.floor(Math.random() * 10)];
    }
    return id;
  };

  useEffect(() => {
    const init = async () => {
      await checkAccess();
      setevdid();
      getLocation();
    };

    const checkAccess = async () => {
      try {
        const access = await isCollectorOrAdmin();
        setHasAccess(access);
        setIsLoading(false);
        if (!access) {
          setError("You do not have permission to submit evidence.");
          router.push('/request-access');
        } else {
          // Attempt to auto-fill officer name if stored
          const signerAddress = (await window.ethereum.request({ method: 'eth_accounts' }))[0];
          const name = await getName(signerAddress);
          if (name) {
            if (officerNameRef.current) {
              officerNameRef.current.value = name;
            }
          }
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message || "An unknown error occurred.");
        setIsLoading(false);
      }
    };

    const getLocation = () => {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const coords = `${position.coords.latitude}, ${position.coords.longitude}`;
            if (locationRef.current) {
              locationRef.current.value = coords;
            }
          },
          (error) => {
            console.error("Error getting location:", error);
          }
        );
      }
    };

    const setevdid = () => {
      if (evidenceIdRef.current) {
        evidenceIdRef.current.value = generateRandomId();
        evidenceIdRef.current.readOnly = true;
      }
    };

    init();
  }, []);

  const { mutateAsync: upload } = useStorageUpload();

  const uploadDataToIPFS = async (): Promise<string> => {
    const uris = await upload({ data: file });
    return uris[0];
  };

  const handleAddEvidence = async () => {
    setIsSubmitting(true);

    try {
      if (
        !caseIdRef.current?.value ||
        !evidenceIdRef.current?.value ||
        !officerNameRef.current?.value ||
        !locationRef.current?.value ||
        !evidenceDescriptionRef.current?.value ||
        file.length === 0
      ) {
        toast({
          title: "All fields are required.",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
        setIsSubmitting(false);
        return;
      }

      const evidenceId = parseInt(evidenceIdRef.current.value);
      if (isNaN(evidenceId) || evidenceId < 100000 || evidenceId > 999999) {
        toast({
          title: "Invalid Evidence ID",
          description: "Evidence ID must be a 6-digit number.",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
        setIsSubmitting(false);
        return;
      }

      let ipfsLink = await uploadDataToIPFS();
      ipfsLink = convertIPFSUriToUrl(ipfsLink);

      const response = await addEvidence(
        caseIdRef.current.value,
        evidenceId,
        officerNameRef.current.value,
        locationRef.current.value,
        evidenceDescriptionRef.current.value,
        ipfsLink,
        evidenceType
      );

      if (response.status) {
        toast({
          title: "Evidence submitted successfully.",
          status: "success",
          duration: 5000,
          isClosable: true,
        });
        // Reset form fields
        caseIdRef.current.value = "";
        evidenceIdRef.current.value = "";
        evidenceDescriptionRef.current.value = "";
        setFile([]);
        setEvidenceType(0);
        // Do not reset officerName and location as they might remain the same
      } else {
        let errorMsg = "An unknown error occurred.";
        const match = response.error.match(/reason="([^"]+)"/);
        errorMsg = match ? match[1] : response.error;
        toast({
          title: "Failed to transfer custody.",
          description: errorMsg,
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      }
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error",
        description: err.message || "An unknown error occurred.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Box className="min-h-screen flex justify-center items-center">
        <Spinner size="xl" />
      </Box>
    );
  }

  if (!hasAccess) {
    return (
      <Box className="min-h-screen flex justify-center items-center">
        <Alert status="error">
          <AlertIcon />
          {error || "You do not have permission to view this page."}
        </Alert>
      </Box>
    );
  }

  return (
    <Box className="min-h-screen flex justify-center items-center pt-16 pb-16 px-6 bg-muted/40">
      <Box 
        maxW="700px" 
        w="100%" 
        p={8} 
        borderRadius="xl"
        className="bg-card border border-border shadow-sm"
      >
        <Heading as="h1" size="xl" mb={2} color="hsl(var(--foreground))" fontWeight="bold">
          Submit Evidence
        </Heading>
        <Text color="hsl(var(--muted-foreground))" mb={8} fontSize="md">
          Upload and submit evidence securely to the blockchain system.
        </Text>

        <Box as="form" display="flex" flexDirection="column" gap={6}>
          <FormControl id="caseId" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Case ID</FormLabel>
            <Input 
              placeholder="Enter case ID" 
              ref={caseIdRef} 
              size="lg"
              borderRadius="md"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            />
          </FormControl>

          <FormControl id="evidenceId" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Evidence ID (Pre-assigned)</FormLabel>
            <Input 
              placeholder="Enter evidence ID" 
              ref={evidenceIdRef} 
              size="lg"
              borderRadius="md"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            />
          </FormControl>

          <FormControl id="officerName" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Officer Name</FormLabel>
            <Input 
              placeholder="Enter officer name" 
              ref={officerNameRef} 
              size="lg"
              borderRadius="md"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            />
          </FormControl>

          <FormControl id="location" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Location</FormLabel>
            <Input 
              placeholder="Enter location" 
              ref={locationRef} 
              size="lg"
              borderRadius="md"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            />
          </FormControl>

          <FormControl id="evidenceType" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Evidence Type</FormLabel>
            <Select
              placeholder="Select evidence type"
              value={evidenceType.toString()}
              onChange={(e) => setEvidenceType(Number(e.target.value))}
              size="lg"
              borderRadius="md"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            >
              <option value="0">Forensic Evidence</option>
              <option value="1">Computer-Based Evidence</option>
              <option value="2">Network & Internet-Based Evidence</option>
              <option value="3">Social Media & Communication Evidence</option>
              <option value="4">Mobile Device Evidence (GPS Data)</option>
              <option value="5">Cybercrime Evidence</option>
              <option value="6">Surveillance & IoT Data</option>
              <option value="7">Financial & Transactional Evidence</option>
            </Select>
          </FormControl>

          <FormControl id="evidenceDescription" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Evidence Description</FormLabel>
            <Textarea
              placeholder="Enter evidence description"
              ref={evidenceDescriptionRef}
              size="lg"
              borderRadius="md"
              minH="120px"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            />
          </FormControl>

          <FormControl id="file" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Upload Evidence File</FormLabel>
            <Box
              p={4}
              borderWidth="2px"
              borderStyle="dashed"
              borderColor="hsl(var(--border))"
              borderRadius="md"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              transition="all 0.2s"
              bg="hsl(var(--background))"
            >
              <Input
                type="file"
                accept="*"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFile(e.target.files ? Array.from(e.target.files) : [])
                }
                size="lg"
                border="none"
                p={0}
                _focus={{ boxShadow: "none" }}
              />
            </Box>
          </FormControl>

          <Button
            bg="hsl(var(--primary))"
            color="hsl(var(--primary-foreground))"
            size="lg"
            isLoading={isSubmitting}
            onClick={handleAddEvidence}
            width="full"
            borderRadius="md"
            fontWeight="semibold"
            _hover={{ bg: "hsl(var(--primary) / 0.9)" }}
            _active={{ bg: "hsl(var(--primary))" }}
            mt={2}
          >
            Submit Evidence
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
