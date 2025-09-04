import { useActionState, useState } from "react"

import { Input } from "../components/Input"
import { Button } from "../components/Button"

import { z, ZodError } from "zod"
import { api } from "../services/api"
import { UseAuth } from "../hooks/UseAuth"

import { AxiosError } from "axios"


const signInSchema = z.object({
  email: z.email({ message: "E-mail inválido" }),
  password: z.string().trim().min(1, { message: "Informe a senha" })
})


export function SignIn() {

  const [state, formAction, isLoading] = useActionState(signIn, null)
  const auth = UseAuth()




  async function signIn(_: any, formData: FormData) {

    try {
      const data = signInSchema.parse({
        email: formData.get("email"),
        password: formData.get("password")
      })

      const response = await api.post("/sessions", data)
      auth.save(response.data)




    } catch (error) {

      if (error instanceof ZodError) {
        return { message: error.issues[0].message }
      }
      if (error instanceof AxiosError) {
        return { message: error.response?.data.message }
      }

      console.log(console.error);
      return { message: "Não foi possível entrar" }
    }



  }





  return (
    <div >
      <form action={formAction} className="w-full flex flex-col gap-4" >
        <Input
          required
          legend="E-mail"
          type="email"
          placeholder="seu@email.com"
          name="email"
        />

        <Input
          required
          legend="Senha"
          type="password"
          placeholder="123456"
          name="password"

        />
        <p className="text-sm text-red-500 text-center my-4 font-medium">
          {state?.message}
        </p>
        <Button type="submit" isLoading={isLoading}>Entrar</Button>



        <a href="/signup" className="text-sm font-semibold text-gray-100 mt-10 mb-4 text-center hover:text-green-800 transition ease-linear">Criar conta</a>

      </form>
    </div>
  )
}