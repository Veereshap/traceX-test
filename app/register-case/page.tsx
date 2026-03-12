// app/register-cases/page.tsx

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
import { addCase, isCollectorOrAdmin } from "@/utils/helpers";
import { useRouter } from 'next/navigation';

export default function RegisterCase() {
  const courtIdRef = useRef<HTMLInputElement>(null);
  const caseDescriptionRef = useRef<HTMLTextAreaElement>(null);
  const caseTypeRef = useRef<HTMLSelectElement>(null);
  const petitionerRef = useRef<HTMLInputElement>(null);
  const respondentRef = useRef<HTMLInputElement>(null);
  const startDateRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [hasAccess, setHasAccess] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const toast = useToast();



  useEffect(() => {
    const checkAccess = async () => {
      try {
        const access = await isCollectorOrAdmin();
        setHasAccess(access);
        setIsLoading(false);
        if (!access) {
          router.push('/request-access');
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'An unknown error occurred.');
        setIsLoading(false);
      }
    };
    checkAccess();
  }, []);

  const handleAddCase = async () => {
    setIsSubmitting(true);

    try {
      if (
        !courtIdRef.current?.value ||
        !caseDescriptionRef.current?.value ||
        !caseTypeRef.current?.value ||
        !petitionerRef.current?.value ||
        !respondentRef.current?.value ||
        !startDateRef.current?.value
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

      // The default status for every case is "Open"
      const defaultStatus = "Open";

      const response = await addCase(
        courtIdRef.current.value,
        caseDescriptionRef.current.value,
        caseTypeRef.current.value,
        petitionerRef.current.value,
        respondentRef.current.value,
        startDateRef.current.value,
        defaultStatus
      );

      if (response.status) {
        toast({
          title: `Case registered successfully with Case ID: ${response.newCaseId}`,
          status: "success",
          duration: 5000,
          isClosable: true,
        });
        // Reset form fields
        courtIdRef.current.value = "";
        caseDescriptionRef.current.value = "";
        petitionerRef.current.value = "";
        respondentRef.current.value = "";
        startDateRef.current.value = "";
        caseTypeRef.current.value = "";
      } else {
        toast({
          title: "Failed to register case.",
          description: response.error || "An unknown error occurred.",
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
          Register Case
        </Heading>
        <Text color="hsl(var(--muted-foreground))" mb={8} fontSize="md">
          Fill in the details below to register a new case in the system.
        </Text>

        <Box as="form" display="flex" flexDirection="column" gap={6}>
          <FormControl id="courtId" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>FIR No.</FormLabel>
            <Input
              placeholder="Enter FIR No."
              ref={courtIdRef}
              size="lg"
              borderRadius="md"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            />
          </FormControl>

          <FormControl id="caseDescription" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Case Description</FormLabel>
            <Textarea
              placeholder="Enter case description"
              ref={caseDescriptionRef}
              size="lg"
              borderRadius="md"
              minH="120px"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            />
          </FormControl>

          <FormControl id="caseType" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Case Type</FormLabel>
            <Select 
              placeholder="Select case type" 
              ref={caseTypeRef}
              size="lg"
              borderRadius="md"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            >
              <option value="Civil">Civil</option>
              <option value="Criminal">Criminal</option>
              <option value="Family">Family</option>
            </Select>
          </FormControl>

          <FormControl id="petitioner" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Petitioner</FormLabel>
            <Input
              placeholder="Enter petitioner name"
              ref={petitionerRef}
              size="lg"
              borderRadius="md"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            />
          </FormControl>

          <FormControl id="respondent" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Respondent</FormLabel>
            <Input
              placeholder="Enter respondent name"
              ref={respondentRef}
              size="lg"
              borderRadius="md"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            />
          </FormControl>

          <FormControl id="startDateTime" isRequired>
            <FormLabel fontWeight="semibold" color="hsl(var(--foreground))" mb={2}>Start Date</FormLabel>
            <Input
              type="date"
              ref={startDateRef}
              size="lg"
              borderRadius="md"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
              _hover={{ borderColor: "hsl(var(--ring))" }}
              _focus={{ borderColor: "hsl(var(--ring))", boxShadow: "0 0 0 1px hsl(var(--ring))" }}
            />
          </FormControl>

          <Button
            bg="hsl(var(--primary))"
            color="hsl(var(--primary-foreground))"
            size="lg"
            isLoading={isSubmitting}
            onClick={handleAddCase}
            width="full"
            borderRadius="md"
            fontWeight="semibold"
            _hover={{ bg: "hsl(var(--primary) / 0.9)" }}
            _active={{ bg: "hsl(var(--primary))" }}
            mt={2}
          >
            Register Case
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
