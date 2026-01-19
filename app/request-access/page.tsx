"use client"

import { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Checkbox,
  IconButton,
  Input,
  Text,
  VStack,
  useDisclosure,
  useToast,
  Link,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
} from '@chakra-ui/react'
import { InfoIcon } from '@chakra-ui/icons'
import emailjs from 'emailjs-com'

const SERVICE_ID = 'service_ql9edpj'
const USER_TEMPLATE_ID = 'template_2dzbl5o'
const ADMIN_TEMPLATE_ID = 'template_k40cgky'
const PUBLIC_KEY = 'PCRgUXc9Z4R3ydxb8'

export default function RequestAccess() {
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [email, setEmail] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const { isOpen: isTermsOpen, onOpen: onTermsOpen, onClose: onTermsClose } =
    useDisclosure()
  const { isOpen: isInfoOpen, onOpen: onInfoOpen, onClose: onInfoClose } =
    useDisclosure()

  useEffect(() => {
    emailjs.init(PUBLIC_KEY)
  }, [])

  const handleSubmit = async () => {
    if (!name || !address || !email) {
      toast({
        title: 'Missing information',
        description: 'Please fill in all fields.',
        status: 'warning',
        isClosable: true,
      })
      return
    }

    setLoading(true)

    try {
      // 1️⃣ Send confirmation email to USER
      await emailjs.send(SERVICE_ID, USER_TEMPLATE_ID, {
        name,
        address,
        email,
      })

      // 2️⃣ Send notification email to ADMIN (YOU)
      await emailjs.send(SERVICE_ID, ADMIN_TEMPLATE_ID, {
        name,
        address,
        email,
      })

      toast({
        title: 'Request sent successfully',
        description: `Hi ${name}, a confirmation email has been sent.`,
        status: 'success',
        isClosable: true,
      })

      setName('')
      setAddress('')
      setEmail('')
      setAgreed(false)
    } catch (err) {
      console.error('EmailJS error:', err)
      toast({
        title: 'Error',
        description: 'Failed to send request. Try again later.',
        status: 'error',
        isClosable: true,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box maxW="lg" mx="auto" mt="12" p="8" borderWidth="3px" borderRadius="lg">
      <IconButton
        icon={<InfoIcon />}
        position="absolute"
        top="4"
        right="4"
        aria-label="Info"
        onClick={onInfoOpen}
      />

      <Text fontSize="3xl" fontWeight="bold" mb="8" textAlign="center">
        Request Access
      </Text>

      <VStack spacing="6">
        <Input placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} />
        <Input placeholder="Your wallet address" value={address} onChange={e => setAddress(e.target.value)} />
        <Input type="email" placeholder="Your email address" value={email} onChange={e => setEmail(e.target.value)} />

        <Checkbox isChecked={agreed} onChange={e => setAgreed(e.target.checked)}>
          I agree to the <Link color="blue.500" onClick={onTermsOpen}>Terms & Conditions</Link>
        </Checkbox>

        <Button
          w="full"
          colorScheme="blue"
          onClick={handleSubmit}
          isLoading={loading}
          isDisabled={!agreed}
        >
          Submit
        </Button>
      </VStack>

      {/* Terms Modal */}
      <Modal isOpen={isTermsOpen} onClose={onTermsClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Terms & Conditions</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>Use TraceX responsibly. Unauthorized use may result in access revocation.</Text>
          </ModalBody>
          <ModalFooter>
            <Button onClick={onTermsClose}>Close</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Info Modal */}
      <Modal isOpen={isInfoOpen} onClose={onInfoClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Info</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>
              This form appears if your wallet does not yet have permission to access TraceX.
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button onClick={onInfoClose}>Close</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  )
}